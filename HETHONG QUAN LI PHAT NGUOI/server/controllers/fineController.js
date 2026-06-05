import { pool } from "../config/db.js";

function mapFine(row) {
  return {
    maBienBan: row.ma_bien_ban,
    maViPham: row.ma_vi_pham,
    maNguoiLap: row.ma_nguoi_lap,
    hoTenNguoiLap: row.ho_ten_nguoi_lap,
    ngayLap: row.ngay_lap,
    soTienPhat: parseFloat(row.so_tien_phat),
    hanNopPhat: row.han_nop_phat,
    trangThaiNopPhat: row.trang_thai_nop_phat,
    ngayNopPhat: row.ngay_nop_phat,
    phuongThucThanhToan: row.phuong_thuc_thanh_toan || "",
    maGiaoDich: row.ma_giao_dich || "",
    ghiChu: row.ghi_chu || "",
    viPham: {
      maViPham: row.ma_vi_pham,
      bienSo: row.bien_so,
      loaiViPham: row.loai_vi_pham,
      thoiGianViPham: row.thoi_gian_vi_pham,
      anhBangChung: row.anh_bang_chung,
      videoBangChung: row.video_bang_chung || "",
      tenCamera: row.ten_camera,
      viTri: row.vi_tri
    },
    chuXe: row.ho_ten_chu ? {
      hoTen: row.ho_ten_chu,
      soCccd: row.so_cccd,
      soDienThoai: row.so_dien_thoai,
      email: row.email,
      diaChi: row.dia_chi
    } : null
  };
}

export async function getAllFines(req, res) {
  try {
    let sql = `
      SELECT b.*, u.ho_ten as ho_ten_nguoi_lap,
             v.bien_so, v.loai_vi_pham, v.thoi_gian_vi_pham, v.anh_bang_chung, v.video_bang_chung,
             c.ten_camera, c.vi_tri,
             o.ho_ten as ho_ten_chu, o.so_cccd, o.so_dien_thoai, o.email, o.dia_chi
      FROM bien_ban_phat_nguoi b
      JOIN nguoi_dung u ON b.ma_nguoi_lap = u.ma_nguoi_dung
      JOIN vi_pham v ON b.ma_vi_pham = v.ma_vi_pham
      JOIN camera c ON v.ma_camera = c.ma_camera
      LEFT JOIN phuong_tien p ON v.bien_so = p.bien_so
      LEFT JOIN chu_phuong_tien o ON p.ma_chu_xe = o.ma_chu_xe
      WHERE 1=1
    `;
    const params = [];

    if (req.query.trangThaiNopPhat) {
      sql += " AND b.trang_thai_nop_phat = ?";
      params.push(req.query.trangThaiNopPhat);
    }
    if (req.query.bienSo) {
      sql += " AND v.bien_so LIKE ?";
      params.push(`%${req.query.bienSo}%`);
    }

    sql += " ORDER BY b.ngay_lap DESC";

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(mapFine));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi lấy danh sách biên bản." });
  }
}

export async function getFineById(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT b.*, u.ho_ten as ho_ten_nguoi_lap,
             v.bien_so, v.loai_vi_pham, v.thoi_gian_vi_pham, v.anh_bang_chung, v.video_bang_chung,
             c.ten_camera, c.vi_tri,
             o.ho_ten as ho_ten_chu, o.so_cccd, o.so_dien_thoai, o.email, o.dia_chi
      FROM bien_ban_phat_nguoi b
      JOIN nguoi_dung u ON b.ma_nguoi_lap = u.ma_nguoi_dung
      JOIN vi_pham v ON b.ma_vi_pham = v.ma_vi_pham
      JOIN camera c ON v.ma_camera = c.ma_camera
      LEFT JOIN phuong_tien p ON v.bien_so = p.bien_so
      LEFT JOIN chu_phuong_tien o ON p.ma_chu_xe = o.ma_chu_xe
      WHERE b.ma_bien_ban = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy biên bản." });
    res.json(mapFine(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

export async function createFine(req, res) {
  try {
    const { maViPham, soTienPhat, hanNopPhat, ghiChu } = req.body;
    const maNguoiLap = req.user?.userId;

    if (!maViPham || !soTienPhat || !hanNopPhat) {
      return res.json({ success: false, message: "Vui lòng nhập đầy đủ thông tin: Mã vi phạm, Số tiền phạt, Hạn nộp phạt." });
    }

    const [existingFine] = await pool.query("SELECT ma_bien_ban FROM bien_ban_phat_nguoi WHERE ma_vi_pham = ?", [maViPham]);
    if (existingFine.length > 0) {
      return res.json({ success: false, message: "Vi phạm này đã được lập biên bản xử lý." });
    }

    const maBienBan = "BB-" + String(new Date().getFullYear()) + "-" + String(Date.now()).slice(-6);

    await pool.query(
      `INSERT INTO bien_ban_phat_nguoi (ma_bien_ban, ma_vi_pham, ma_nguoi_lap, ngay_lap, so_tien_phat, han_nop_phat, trang_thai_nop_phat, ghi_chu)
       VALUES (?, ?, ?, NOW(), ?, ?, 'CHUA_NOP', ?)`,
      [maBienBan, maViPham, maNguoiLap, soTienPhat, hanNopPhat, ghiChu || null]
    );

    // Update violation status
    await pool.query("UPDATE vi_pham SET trang_thai = 'DA_XAC_MINH' WHERE ma_vi_pham = ?", [maViPham]);

    res.json({ success: true, maBienBan, message: "Đã lập quyết định xử phạt thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ khi lập biên bản." });
  }
}

export async function payFineSimulated(req, res) {
  try {
    const { phuongThucThanhToan } = req.body;
    const maBienBan = req.params.id;

    const [existing] = await pool.query("SELECT * FROM bien_ban_phat_nguoi WHERE ma_bien_ban = ?", [maBienBan]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: "Không tìm thấy biên bản." });

    if (existing[0].trang_thai_nop_phat === "DA_NOP") {
      return res.json({ success: false, message: "Biên bản này đã được nộp phạt trước đó." });
    }

    const maGiaoDich = "GD-" + String(Date.now());
    await pool.query(
      `UPDATE bien_ban_phat_nguoi
       SET trang_thai_nop_phat = 'DA_NOP', ngay_nop_phat = NOW(), phuong_thuc_thanh_toan = ?, ma_giao_dich = ?
       WHERE ma_bien_ban = ?`,
      [phuongThucThanhToan || "Thanh toán trực tuyến", maGiaoDich, maBienBan]
    );

    res.json({ success: true, maGiaoDich, message: "Nộp phạt trực tuyến thành công!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}

export async function lookupPlate(req, res) {
  try {
    const bienSo = req.params.plate;
    if (!bienSo) return res.status(400).json({ message: "Vui lòng nhập biển số xe." });

    // Find all violations for this plate
    const [violations] = await pool.query(`
      SELECT v.*, c.ten_camera, c.vi_tri
      FROM vi_pham v
      JOIN camera c ON v.ma_camera = c.ma_camera
      WHERE v.bien_so = ?
      ORDER BY v.thoi_gian_vi_pham DESC
    `, [bienSo]);

    // Find all fines (bien ban) associated with these violations
    const [fines] = await pool.query(`
      SELECT b.*, u.ho_ten as ho_ten_nguoi_lap,
             v.bien_so, v.loai_vi_pham, v.thoi_gian_vi_pham, v.anh_bang_chung, v.video_bang_chung,
             c.ten_camera, c.vi_tri
      FROM bien_ban_phat_nguoi b
      JOIN nguoi_dung u ON b.ma_nguoi_lap = u.ma_nguoi_dung
      JOIN vi_pham v ON b.ma_vi_pham = v.ma_vi_pham
      JOIN camera c ON v.ma_camera = c.ma_camera
      WHERE v.bien_so = ?
      ORDER BY b.ngay_lap DESC
    `, [bienSo]);

    // Query vehicle info
    const [vehicleRows] = await pool.query(`
      SELECT p.*, c.ho_ten, c.so_cccd, c.so_dien_thoai, c.email, c.dia_chi
      FROM phuong_tien p
      JOIN chu_phuong_tien c ON p.ma_chu_xe = c.ma_chu_xe
      WHERE p.bien_so = ?
    `, [bienSo]);

    const vehicleInfo = vehicleRows.length > 0 ? {
      bienSo: vehicleRows[0].bien_so,
      loaiXe: vehicleRows[0].loai_xe,
      hangXe: vehicleRows[0].hang_xe,
      mauXe: vehicleRows[0].mau_xe,
      chuXe: vehicleRows[0].ho_ten
    } : null;

    res.json({
      success: true,
      vehicle: vehicleInfo,
      violations: violations.map(v => ({
        maViPham: v.ma_vi_pham,
        loaiViPham: v.loai_vi_pham,
        thoiGianViPham: v.thoi_gian_vi_pham,
        anhBangChung: v.anh_bang_chung,
        videoBangChung: v.video_bang_chung || "",
        tenCamera: v.ten_camera,
        viTri: v.vi_tri,
        trangThai: v.trang_thai
      })),
      fines: fines.map(b => ({
        maBienBan: b.ma_bien_ban,
        maViPham: b.ma_vi_pham,
        ngayLap: b.ngay_lap,
        soTienPhat: parseFloat(b.so_tien_phat),
        hanNopPhat: b.han_nop_phat,
        trangThaiNopPhat: b.trang_thai_nop_phat,
        ngayNopPhat: b.ngay_nop_phat,
        loaiViPham: b.loai_vi_pham,
        tenCamera: b.ten_camera,
        viTri: b.vi_tri
      }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi tra cứu." });
  }
}
