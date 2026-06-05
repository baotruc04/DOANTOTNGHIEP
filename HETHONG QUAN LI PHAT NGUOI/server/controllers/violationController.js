import { pool } from "../config/db.js";

function mapViolation(row) {
  return {
    maViPham: row.ma_vi_pham,
    maCamera: row.ma_camera,
    tenCamera: row.ten_camera,
    viTri: row.vi_tri,
    bienSo: row.bien_so || "",
    loaiViPham: row.loai_vi_pham,
    thoiGianViPham: row.thoi_gian_vi_pham,
    tocDoViPham: row.toc_do_vi_pham,
    gioiHanTocDo: row.gioi_han_toc_do,
    anhBangChung: row.anh_bang_chung,
    videoBangChung: row.video_bang_chung || "",
    trangThai: row.trang_thai,
    ngayTao: row.ngay_tao,
    chuXe: row.ho_ten ? {
      hoTen: row.ho_ten,
      soDienThoai: row.so_dien_thoai,
      diaChi: row.dia_chi
    } : null
  };
}

export async function getAllViolations(req, res) {
  try {
    let sql = `
      SELECT v.*, c.ten_camera, c.vi_tri, o.ho_ten, o.so_dien_thoai, o.dia_chi
      FROM vi_pham v
      JOIN camera c ON v.ma_camera = c.ma_camera
      LEFT JOIN phuong_tien p ON v.bien_so = p.bien_so
      LEFT JOIN chu_phuong_tien o ON p.ma_chu_xe = o.ma_chu_xe
      WHERE 1=1
    `;
    const params = [];

    if (req.query.trangThai) {
      sql += " AND v.trang_thai = ?";
      params.push(req.query.trangThai);
    }
    if (req.query.maCamera) {
      sql += " AND v.ma_camera = ?";
      params.push(req.query.maCamera);
    }
    if (req.query.loaiViPham) {
      sql += " AND v.loai_vi_pham = ?";
      params.push(req.query.loaiViPham);
    }
    if (req.query.bienSo) {
      sql += " AND v.bien_so LIKE ?";
      params.push(`%${req.query.bienSo}%`);
    }

    sql += " ORDER BY v.thoi_gian_vi_pham DESC";

    const [rows] = await pool.query(sql, params);
    res.json(rows.map(mapViolation));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi lấy danh sách vi phạm." });
  }
}

export async function getViolationById(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, c.ten_camera, c.vi_tri, o.ho_ten, o.so_dien_thoai, o.dia_chi
      FROM vi_pham v
      JOIN camera c ON v.ma_camera = c.ma_camera
      LEFT JOIN phuong_tien p ON v.bien_so = p.bien_so
      LEFT JOIN chu_phuong_tien o ON p.ma_chu_xe = o.ma_chu_xe
      WHERE v.ma_vi_pham = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy vi phạm." });
    res.json(mapViolation(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

export async function createViolationSimulated(req, res) {
  try {
    const { maCamera, bienSo, loaiViPham, tocDoViPham, gioiHanTocDo, anhBangChung, videoBangChung } = req.body;

    if (!maCamera || !loaiViPham || !anhBangChung) {
      return res.json({ success: false, message: "Thiếu dữ liệu vi phạm mô phỏng." });
    }

    const id = "VP-" + String(Date.now()).slice(-6);
    const thoiGian = new Date();

    await pool.query(
      `INSERT INTO vi_pham (ma_vi_pham, ma_camera, bien_so, loai_vi_pham, thoi_gian_vi_pham, toc_do_vi_pham, gioi_han_toc_do, anh_bang_chung, video_bang_chung, trang_thai)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CHO_XAC_MINH')`,
      [id, maCamera, bienSo || null, loaiViPham, thoiGian, tocDoViPham || null, gioiHanTocDo || null, anhBangChung, videoBangChung || null]
    );

    // If there are CSGTs in the system, notify them
    const [csgts] = await pool.query("SELECT ma_nguoi_dung FROM nguoi_dung WHERE vai_tro = 'CSGT'");
    for (const csgt of csgts) {
      const typeLabel = {
        VUOT_DEN_DO: "Vượt đèn đỏ",
        QUA_TOC_DO: "Chạy quá tốc độ",
        DI_NGUOC_CHIEU: "Đi ngược chiều",
        SAI_LAN_DUONG: "Sai làn đường",
        KHONG_DOI_MU_BAO_HIEM: "Không đội mũ bảo hiểm"
      }[loaiViPham] || loaiViPham;

      await pool.query(
        "INSERT INTO thong_bao (tieu_de, noi_dung, loai, nguoi_nhan) VALUES (?, ?, 'warning', ?)",
        ["Phát hiện vi phạm mới", `Camera ghi nhận xe ${bienSo || "không rõ biển số"} vi phạm lỗi: ${typeLabel}`, csgt.ma_nguoi_dung]
      );
    }

    const [rows] = await pool.query(`
      SELECT v.*, c.ten_camera, c.vi_tri
      FROM vi_pham v
      JOIN camera c ON v.ma_camera = c.ma_camera
      WHERE v.ma_vi_pham = ?
    `, [id]);

    res.json({ success: true, violation: mapViolation(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ khi tạo vi phạm giả lập." });
  }
}

export async function updateViolationStatus(req, res) {
  try {
    const { trangThai } = req.body;
    const id = req.params.id;

    if (!["CHO_XAC_MINH", "DA_XAC_MINH", "KHONG_XAC_DINH", "DA_HUY"].includes(trangThai)) {
      return res.json({ success: false, message: "Trạng thái không hợp lệ." });
    }

    await pool.query("UPDATE vi_pham SET trang_thai = ? WHERE ma_vi_pham = ?", [trangThai, id]);
    res.json({ success: true, message: "Cập nhật trạng thái vi phạm thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}
