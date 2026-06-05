import { pool } from "../config/db.js";

function mapAppeal(row) {
  return {
    maKhieuNai: row.ma_khieu_nai,
    maBienBan: row.ma_bien_ban,
    hoTenNguoiGui: row.ho_ten_nguoi_gui,
    soDienThoaiNguoiGui: row.so_dien_thoai_nguoi_gui,
    noiDung: row.noi_dung,
    hinhAnhChungMinh: row.hinh_anh_chung_minh || "",
    ngayGui: row.ngay_gui,
    trangThai: row.trang_thai,
    nguoiGiaiQuyet: row.nguoi_giai_quyet || "",
    hoTenNguoiGiaiQuyet: row.ho_ten_nguoi_giai_quyet || "",
    ngayGiaiQuyet: row.ngay_giai_quyet || "",
    ketQuaGiaiQuyet: row.ket_qua_giai_quyet || "",
    fine: {
      maBienBan: row.ma_bien_ban,
      soTienPhat: parseFloat(row.so_tien_phat),
      trangThaiNopPhat: row.trang_thai_nop_phat,
      bienSo: row.bien_so,
      loaiViPham: row.loai_vi_pham,
      thoiGianViPham: row.thoi_gian_vi_pham,
      viTri: row.vi_tri
    }
  };
}

export async function getAllAppeals(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT k.*, b.so_tien_phat, b.trang_thai_nop_phat, v.bien_so, v.loai_vi_pham, v.thoi_gian_vi_pham, c.vi_tri,
             u.ho_ten as ho_ten_nguoi_giai_quyet
      FROM khieu_nai k
      JOIN bien_ban_phat_nguoi b ON k.ma_bien_ban = b.ma_bien_ban
      JOIN vi_pham v ON b.ma_vi_pham = v.ma_vi_pham
      JOIN camera c ON v.ma_camera = c.ma_camera
      LEFT JOIN nguoi_dung u ON k.nguoi_giai_quyet = u.ma_nguoi_dung
      ORDER BY k.ngay_gui DESC
    `);
    res.json(rows.map(mapAppeal));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi lấy danh sách khiếu nại." });
  }
}

export async function createAppeal(req, res) {
  try {
    const { maBienBan, hoTenNguoiGui, soDienThoaiNguoiGui, noiDung, hinhAnhChungMinh } = req.body;

    if (!maBienBan || !hoTenNguoiGui || !soDienThoaiNguoiGui || !noiDung) {
      return res.json({ success: false, message: "Vui lòng nhập đầy đủ thông tin khiếu nại." });
    }

    const [fine] = await pool.query("SELECT * FROM bien_ban_phat_nguoi WHERE ma_bien_ban = ?", [maBienBan]);
    if (fine.length === 0) {
      return res.json({ success: false, message: "Mã biên bản phạt không tồn tại trên hệ thống." });
    }

    if (fine[0].trang_thai_nop_phat === "DA_NOP") {
      return res.json({ success: false, message: "Biên bản này đã nộp phạt, không thể khiếu nại." });
    }

    const maKhieuNai = "KN-" + String(Date.now()).slice(-6);

    await pool.query(
      `INSERT INTO khieu_nai (ma_khieu_nai, ma_bien_ban, ho_ten_nguoi_gui, so_dien_thoai_nguoi_gui, noi_dung, hinh_anh_chung_minh, ngay_gui, trang_thai)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), 'CHO_GIAI_QUYET')`,
      [maKhieuNai, maBienBan, hoTenNguoiGui, soDienThoaiNguoiGui, noiDung, hinhAnhChungMinh || null]
    );

    // Update Fine Status to DANG_KHIEU_NAI
    await pool.query("UPDATE bien_ban_phat_nguoi SET trang_thai_nop_phat = 'DANG_KHIEU_NAI' WHERE ma_bien_ban = ?", [maBienBan]);

    // Send notifications to CSGT
    const [csgts] = await pool.query("SELECT ma_nguoi_dung FROM nguoi_dung WHERE vai_tro = 'CSGT'");
    for (const csgt of csgts) {
      await pool.query(
        "INSERT INTO thong_bao (tieu_de, noi_dung, loai, nguoi_nhan) VALUES (?, ?, 'warning', ?)",
        ["Khiếu nại mới", `Nhận đơn khiếu nại mới từ công dân ${hoTenNguoiGui} cho biên bản ${maBienBan}.`, csgt.ma_nguoi_dung]
      );
    }

    res.json({ success: true, message: "Gửi đơn khiếu nại thành công. Vui lòng chờ phản hồi giải quyết." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ khi tạo khiếu nại." });
  }
}

export async function resolveAppeal(req, res) {
  try {
    const { trangThai, ketQuaGiaiQuyet } = req.body;
    const maKhieuNai = req.params.id;
    const maNguoiGiaiQuyet = req.user?.userId;

    if (!["CHAP_NHAN", "BAC_BO"].includes(trangThai)) {
      return res.json({ success: false, message: "Quyết định giải quyết không hợp lệ." });
    }

    const [appeal] = await pool.query("SELECT * FROM khieu_nai WHERE ma_khieu_nai = ?", [maKhieuNai]);
    if (appeal.length === 0) return res.status(404).json({ success: false, message: "Không tìm thấy đơn khiếu nại." });

    await pool.query(
      `UPDATE khieu_nai
       SET trang_thai = ?, nguoi_giai_quyet = ?, ngay_giai_quyet = NOW(), ket_qua_giai_quyet = ?
       WHERE ma_khieu_nai = ?`,
      [trangThai, maNguoiGiaiQuyet, ketQuaGiaiQuyet || null, maKhieuNai]
    );

    // If accepted (CHAP_NHAN), cancel/void the fine decision, else restore status to CHUA_NOP
    const fineStatus = trangThai === "CHAP_NHAN" ? "DA_NOP" : "CHUA_NOP"; // If accepted, mark paid/resolved; or we can have a cancellation. Here let's set back to CHUA_NOP or mark as DA_NOP/resolved without payment
    // Let's check fine status: if CHAP_NHAN, we cancel it (we can set trang_thai_nop_phat = 'DA_NOP' with a note that it was resolved/canceled by appeal, or keep it. Let's make it 'DA_NOP' so it doesn't show as unpaid)
    // Wait, let's keep it 'DA_NOP' for CHAP_NHAN, and 'CHUA_NOP' for BAC_BO. If CHAP_NHAN, we also write a note to bien_ban_phat_nguoi:
    const note = trangThai === "CHAP_NHAN" ? "Đã được miễn giảm phạt sau khi duyệt khiếu nại." : "Khiếu nại bị từ chối.";
    await pool.query(
      "UPDATE bien_ban_phat_nguoi SET trang_thai_nop_phat = ?, ghi_chu = CONCAT(COALESCE(ghi_chu, ''), ?) WHERE ma_bien_ban = ?",
      [fineStatus, `\n[KN] ${note}`, appeal[0].ma_bien_ban]
    );

    res.json({ success: true, message: "Đã duyệt và phản hồi giải quyết khiếu nại thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}
