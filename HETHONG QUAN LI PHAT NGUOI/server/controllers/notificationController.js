import { pool } from "../config/db.js";

export async function getNotifications(req, res) {
  try {
    const maNguoiDung = req.user?.userId;
    const [rows] = await pool.query(
      "SELECT * FROM thong_bao WHERE nguoi_nhan = ? ORDER BY ngay_tao DESC LIMIT 50",
      [maNguoiDung]
    );

    res.json(rows.map(row => ({
      id: row.id,
      tieuDe: row.tieu_de,
      noiDung: row.noi_dung,
      loai: row.loai,
      nguoiNhan: row.nguoi_nhan,
      daDoc: !!row.da_doc,
      ngayTao: row.ngay_tao
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

export async function markAsRead(req, res) {
  try {
    const maNguoiDung = req.user?.userId;
    const { id } = req.params;

    if (id === "all") {
      await pool.query(
        "UPDATE thong_bao SET da_doc = TRUE WHERE nguoi_nhan = ?",
        [maNguoiDung]
      );
    } else {
      await pool.query(
        "UPDATE thong_bao SET da_doc = TRUE WHERE id = ? AND nguoi_nhan = ?",
        [id, maNguoiDung]
      );
    }

    res.json({ success: true, message: "Đã đánh dấu đã đọc." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}
