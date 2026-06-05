import { pool } from "../config/db.js";

export async function getStats(req, res) {
  try {
    // 1. Camera counts
    const [[{ total: totalCameras }]] = await pool.query("SELECT COUNT(*) as total FROM camera");
    const [[{ active: activeCameras }]] = await pool.query("SELECT COUNT(*) as active FROM camera WHERE trang_thai = 'HOAT_DONG'");
    const [[{ error: errorCameras }]] = await pool.query("SELECT COUNT(*) as error FROM camera WHERE trang_thai = 'BAO_TRI'");

    // 2. Violations counts
    const [[{ total: totalViolations }]] = await pool.query("SELECT COUNT(*) as total FROM vi_pham");
    const [[{ pending: pendingViolations }]] = await pool.query("SELECT COUNT(*) as pending FROM vi_pham WHERE trang_thai = 'CHO_XAC_MINH'");
    
    // 3. Fines revenue stats
    const [[{ totalPaid: totalPaidAmount }]] = await pool.query("SELECT SUM(so_tien_phat) as totalPaid FROM bien_ban_phat_nguoi WHERE trang_thai_nop_phat = 'DA_NOP'");
    const [[{ totalUnpaid: totalUnpaidAmount }]] = await pool.query("SELECT SUM(so_tien_phat) as totalUnpaid FROM bien_ban_phat_nguoi WHERE trang_thai_nop_phat IN ('CHUA_NOP', 'QUA_HAN')");

    // 4. Violation types breakdown
    const [typesBreakdown] = await pool.query(`
      SELECT loai_vi_pham, COUNT(*) as count
      FROM vi_pham
      GROUP BY loai_vi_pham
    `);

    // 5. Monthly trends (mock/real query grouped by month of the last 6 months)
    const [monthlyStats] = await pool.query(`
      SELECT DATE_FORMAT(thoi_gian_vi_pham, '%m/%Y') as month, COUNT(*) as count
      FROM vi_pham
      WHERE thoi_gian_vi_pham >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(thoi_gian_vi_pham, '%m/%Y')
      ORDER BY MIN(thoi_gian_vi_pham) ASC
    `);

    // 6. Recent violations
    const [recentViolations] = await pool.query(`
      SELECT v.*, c.ten_camera, c.vi_tri
      FROM vi_pham v
      JOIN camera c ON v.ma_camera = c.ma_camera
      ORDER BY v.thoi_gian_vi_pham DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      summary: {
        totalCameras,
        activeCameras,
        errorCameras,
        totalViolations,
        pendingViolations,
        totalPaidAmount: parseFloat(totalPaidAmount || 0),
        totalUnpaidAmount: parseFloat(totalUnpaidAmount || 0)
      },
      typesBreakdown: typesBreakdown.map(tb => ({
        name: {
          VUOT_DEN_DO: "Vượt đèn đỏ",
          QUA_TOC_DO: "Chạy quá tốc độ",
          DI_NGUOC_CHIEU: "Đi ngược chiều",
          SAI_LAN_DUONG: "Sai làn đường",
          KHONG_DOI_MU_BAO_HIEM: "Không đội mũ bảo hiểm"
        }[tb.loai_vi_pham] || tb.loai_vi_pham,
        code: tb.loai_vi_pham,
        value: tb.count
      })),
      monthlyStats: monthlyStats.map(ms => ({
        name: ms.month,
        count: ms.count
      })),
      recentViolations: recentViolations.map(v => ({
        maViPham: v.ma_vi_pham,
        bienSo: v.bien_so || "Chưa nhận diện",
        loaiViPham: v.loai_vi_pham,
        thoiGianViPham: v.thoi_gian_vi_pham,
        tenCamera: v.ten_camera,
        viTri: v.vi_tri,
        trangThai: v.trang_thai,
        anhBangChung: v.anh_bang_chung
      }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi máy chủ khi lấy dữ liệu thống kê." });
  }
}
