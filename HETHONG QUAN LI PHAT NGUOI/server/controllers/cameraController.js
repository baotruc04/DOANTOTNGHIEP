import { pool } from "../config/db.js";

function mapCamera(row) {
  return {
    maCamera: row.ma_camera,
    tenCamera: row.ten_camera,
    viTri: row.vi_tri,
    kinhDo: parseFloat(row.kinh_do),
    viDo: parseFloat(row.vi_do),
    rtspUrl: row.rtsp_url || "",
    trangThai: row.trang_thai,
    ngayTao: row.ngay_tao,
    ngayCapNhat: row.ngay_cap_nhat
  };
}

export async function getAllCameras(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM camera ORDER BY ngay_tao DESC");
    res.json(rows.map(mapCamera));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi lấy danh sách camera." });
  }
}

export async function getCameraById(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM camera WHERE ma_camera = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy camera." });
    res.json(mapCamera(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

export async function createCamera(req, res) {
  try {
    const { maCamera, tenCamera, viTri, kinhDo, viDo, rtspUrl, trangThai } = req.body;

    if (!maCamera || !tenCamera || !viTri || !kinhDo || !viDo) {
      return res.json({ success: false, message: "Vui lòng nhập đầy đủ các thông tin bắt buộc." });
    }

    const [existing] = await pool.query("SELECT ma_camera FROM camera WHERE ma_camera = ?", [maCamera]);
    if (existing.length > 0) return res.json({ success: false, message: "Mã camera đã tồn tại." });

    await pool.query(
      "INSERT INTO camera (ma_camera, ten_camera, vi_tri, kinh_do, vi_do, rtsp_url, trang_thai) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [maCamera, tenCamera, viTri, kinhDo, viDo, rtspUrl || null, trangThai || "HOAT_DONG"]
    );

    const [rows] = await pool.query("SELECT * FROM camera WHERE ma_camera = ?", [maCamera]);
    res.json({ success: true, camera: mapCamera(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}

export async function updateCamera(req, res) {
  try {
    const { tenCamera, viTri, kinhDo, viDo, rtspUrl, trangThai } = req.body;
    const id = req.params.id;

    const [existing] = await pool.query("SELECT * FROM camera WHERE ma_camera = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: "Không tìm thấy camera." });

    await pool.query(
      "UPDATE camera SET ten_camera = ?, vi_tri = ?, kinh_do = ?, vi_do = ?, rtsp_url = ?, trang_thai = ? WHERE ma_camera = ?",
      [tenCamera, viTri, kinhDo, viDo, rtspUrl || null, trangThai, id]
    );

    const [rows] = await pool.query("SELECT * FROM camera WHERE ma_camera = ?", [id]);
    res.json({ success: true, camera: mapCamera(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}

export async function deleteCamera(req, res) {
  try {
    const id = req.params.id;
    // Check if camera has violations associated with it
    const [violations] = await pool.query("SELECT ma_vi_pham FROM vi_pham WHERE ma_camera = ?", [id]);
    if (violations.length > 0) {
      return res.json({ success: false, message: "Không thể xóa camera đã có dữ liệu vi phạm ghi nhận." });
    }

    await pool.query("DELETE FROM camera WHERE ma_camera = ?", [id]);
    res.json({ success: true, message: "Đã xóa camera thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}
