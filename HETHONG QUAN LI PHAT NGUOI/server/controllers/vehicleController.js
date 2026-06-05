import { pool } from "../config/db.js";

function mapVehicle(row) {
  return {
    bienSo: row.bien_so,
    maChuXe: row.ma_chu_xe,
    loaiXe: row.loai_xe,
    hangXe: row.hang_xe,
    mauXe: row.mau_xe,
    namSanXuat: row.nam_san_xuat,
    chuXe: {
      hoTen: row.ho_ten,
      soCccd: row.so_cccd,
      soDienThoai: row.so_dien_thoai,
      email: row.email,
      diaChi: row.dia_chi
    }
  };
}

export async function getAllVehicles(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.ho_ten, c.so_cccd, c.so_dien_thoai, c.email, c.dia_chi
      FROM phuong_tien p
      JOIN chu_phuong_tien c ON p.ma_chu_xe = c.ma_chu_xe
      ORDER BY p.bien_so ASC
    `);
    res.json(rows.map(mapVehicle));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ khi lấy danh sách xe." });
  }
}

export async function getVehicleByPlate(req, res) {
  try {
    const plate = req.params.plate;
    const [rows] = await pool.query(`
      SELECT p.*, c.ho_ten, c.so_cccd, c.so_dien_thoai, c.email, c.dia_chi
      FROM phuong_tien p
      JOIN chu_phuong_tien c ON p.ma_chu_xe = c.ma_chu_xe
      WHERE p.bien_so = ?
    `, [plate]);

    if (rows.length === 0) return res.status(404).json({ message: "Không tìm thấy phương tiện." });
    res.json(mapVehicle(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

export async function createVehicle(req, res) {
  try {
    const { bienSo, loaiXe, hangXe, mauXe, namSanXuat, hoTen, soCccd, soDienThoai, email, diaChi } = req.body;

    if (!bienSo || !loaiXe || !hangXe || !mauXe || !hoTen || !soCccd || !soDienThoai || !diaChi) {
      return res.json({ success: false, message: "Vui lòng điền đầy đủ thông tin bắt buộc của xe và chủ xe." });
    }

    const [existingVehicle] = await pool.query("SELECT bien_so FROM phuong_tien WHERE bien_so = ?", [bienSo]);
    if (existingVehicle.length > 0) {
      return res.json({ success: false, message: "Biển số xe này đã được đăng ký trên hệ thống." });
    }

    // Check if owner already exists by CCCD
    let maChuXe;
    const [existingOwner] = await pool.query("SELECT ma_chu_xe FROM chu_phuong_tien WHERE so_cccd = ?", [soCccd]);
    if (existingOwner.length > 0) {
      maChuXe = existingOwner[0].ma_chu_xe;
    } else {
      maChuXe = "CP-" + String(Date.now()).slice(-6);
      await pool.query(
        "INSERT INTO chu_phuong_tien (ma_chu_xe, ho_ten, so_cccd, so_dien_thoai, email, dia_chi) VALUES (?, ?, ?, ?, ?, ?)",
        [maChuXe, hoTen, soCccd, soDienThoai, email || null, diaChi]
      );
    }

    // Insert vehicle
    await pool.query(
      "INSERT INTO phuong_tien (bien_so, ma_chu_xe, loai_xe, hang_xe, mau_xe, nam_san_xuat) VALUES (?, ?, ?, ?, ?, ?)",
      [bienSo, maChuXe, loaiXe, hangXe, mauXe, namSanXuat || null]
    );

    const [rows] = await pool.query(`
      SELECT p.*, c.ho_ten, c.so_cccd, c.so_dien_thoai, c.email, c.dia_chi
      FROM phuong_tien p
      JOIN chu_phuong_tien c ON p.ma_chu_xe = c.ma_chu_xe
      WHERE p.bien_so = ?
    `, [bienSo]);

    res.json({ success: true, vehicle: mapVehicle(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ." });
  }
}
