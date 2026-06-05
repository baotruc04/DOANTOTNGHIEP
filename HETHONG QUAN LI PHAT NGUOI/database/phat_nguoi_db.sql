-- ============================================
-- AI Traffic Fine Management System Database — MySQL
-- Hệ thống Quản lý Phạt nguội bằng AI & Camera quan sát từ xa
-- ============================================

CREATE DATABASE IF NOT EXISTS phat_nguoi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE phat_nguoi_db;

-- 1. Bảng Người dùng (Tài khoản cán bộ CSGT, NV vận hành, ADMIN)
CREATE TABLE IF NOT EXISTS nguoi_dung (
    ma_nguoi_dung VARCHAR(20) PRIMARY KEY,
    ho_ten VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mat_khau VARCHAR(255) NOT NULL,
    vai_tro ENUM('ADMIN', 'CSGT', 'NV_VAN_HANH') NOT NULL DEFAULT 'CSGT',
    so_dien_thoai VARCHAR(20) NULL,
    so_hieu_cong_an VARCHAR(20) NULL COMMENT 'Mã số hiệu ngành của CSGT',
    trang_thai BOOLEAN DEFAULT TRUE,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    ngay_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Bảng Camera giám sát giao thông
CREATE TABLE IF NOT EXISTS camera (
    ma_camera VARCHAR(30) PRIMARY KEY,
    ten_camera VARCHAR(100) NOT NULL,
    vi_tri VARCHAR(255) NOT NULL COMMENT 'Địa chỉ lắp đặt, ngã tư...',
    kinh_do DECIMAL(10, 8) NOT NULL,
    vi_do DECIMAL(10, 8) NOT NULL,
    rtsp_url VARCHAR(255) DEFAULT NULL COMMENT 'Luồng stream camera (giả lập)',
    trang_thai ENUM('HOAT_DONG', 'BAO_TRI', 'NGUNG_HOAT_DONG') DEFAULT 'HOAT_DONG',
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    ngay_cap_nhat DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Bảng Chủ phương tiện (Đăng ký xe)
CREATE TABLE IF NOT EXISTS chu_phuong_tien (
    ma_chu_xe VARCHAR(30) PRIMARY KEY,
    ho_ten VARCHAR(100) NOT NULL,
    so_cccd VARCHAR(20) UNIQUE NOT NULL,
    so_dien_thoai VARCHAR(20) NOT NULL,
    email VARCHAR(100) NULL,
    dia_chi TEXT NOT NULL,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bảng Phương tiện giao thông
CREATE TABLE IF NOT EXISTS phuong_tien (
    bien_so VARCHAR(20) PRIMARY KEY,
    ma_chu_xe VARCHAR(30) NOT NULL,
    loai_xe ENUM('O_TO', 'XE_MAY', 'XE_TAI', 'XE_KHACH') NOT NULL,
    hang_xe VARCHAR(50) NOT NULL,
    mau_xe VARCHAR(50) NOT NULL,
    nam_san_xuat INT NULL,
    FOREIGN KEY (ma_chu_xe) REFERENCES chu_phuong_tien(ma_chu_xe) ON DELETE CASCADE
);

-- 5. Bảng Tin báo Vi phạm (do AI camera phát hiện)
CREATE TABLE IF NOT EXISTS vi_pham (
    ma_vi_pham VARCHAR(30) PRIMARY KEY,
    ma_camera VARCHAR(30) NOT NULL,
    bien_so VARCHAR(20) NULL COMMENT 'AI tự động nhận diện, có thể null hoặc sai sót',
    loai_vi_pham ENUM('VUOT_DEN_DO', 'QUA_TOC_DO', 'DI_NGUOC_CHIEU', 'SAI_LAN_DUONG', 'KHONG_DOI_MU_BAO_HIEM') NOT NULL,
    thoi_gian_vi_pham DATETIME NOT NULL,
    toc_do_vi_pham INT NULL COMMENT 'Tốc độ thực tế đo được (nếu lỗi chạy quá tốc độ)',
    gioi_han_toc_do INT NULL COMMENT 'Giới hạn tốc độ cho phép tại làn đường đó',
    anh_bang_chung VARCHAR(500) NOT NULL COMMENT 'URL hình ảnh chụp vi phạm',
    video_bang_chung VARCHAR(500) NULL COMMENT 'URL video ngắn quay lại khoảnh khắc vi phạm',
    trang_thai ENUM('CHO_XAC_MINH', 'DA_XAC_MINH', 'KHONG_XAC_DINH', 'DA_HUY') DEFAULT 'CHO_XAC_MINH',
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_camera) REFERENCES camera(ma_camera)
);

-- 6. Bảng Biên bản phạt nguội
CREATE TABLE IF NOT EXISTS bien_ban_phat_nguoi (
    ma_bien_ban VARCHAR(30) PRIMARY KEY,
    ma_vi_pham VARCHAR(30) UNIQUE NOT NULL,
    ma_nguoi_lap VARCHAR(20) NOT NULL COMMENT 'Cán bộ CSGT duyệt và lập biên bản',
    ngay_lap DATETIME DEFAULT CURRENT_TIMESTAMP,
    so_tien_phat DECIMAL(15, 2) NOT NULL,
    han_nop_phat DATE NOT NULL,
    trang_thai_nop_phat ENUM('CHUA_NOP', 'DA_NOP', 'QUA_HAN', 'DANG_KHIEU_NAI') DEFAULT 'CHUA_NOP',
    ngay_nop_phat DATETIME NULL,
    phuong_thuc_thanh_toan VARCHAR(50) NULL,
    ma_giao_dich VARCHAR(100) NULL,
    ghi_chu TEXT NULL,
    FOREIGN KEY (ma_vi_pham) REFERENCES vi_pham(ma_vi_pham),
    FOREIGN KEY (ma_nguoi_lap) REFERENCES nguoi_dung(ma_nguoi_dung)
);

-- 7. Bảng Khiếu nại từ người dân
CREATE TABLE IF NOT EXISTS khieu_nai (
    ma_khieu_nai VARCHAR(30) PRIMARY KEY,
    ma_bien_ban VARCHAR(30) NOT NULL,
    ho_ten_nguoi_gui VARCHAR(100) NOT NULL,
    so_dien_thoai_nguoi_gui VARCHAR(20) NOT NULL,
    noi_dung TEXT NOT NULL,
    hinh_anh_chung_minh VARCHAR(500) NULL COMMENT 'Ảnh đính kèm làm bằng chứng khiếu nại',
    ngay_gui DATETIME DEFAULT CURRENT_TIMESTAMP,
    trang_thai ENUM('CHO_GIAI_QUYET', 'CHAP_NHAN', 'BAC_BO') DEFAULT 'CHO_GIAI_QUYET',
    nguoi_giai_quyet VARCHAR(20) NULL COMMENT 'Cán bộ CSGT giải quyết khiếu nại',
    ngay_giai_quyet DATETIME NULL,
    ket_qua_giai_quyet TEXT NULL,
    FOREIGN KEY (ma_bien_ban) REFERENCES bien_ban_phat_nguoi(ma_bien_ban) ON DELETE CASCADE,
    FOREIGN KEY (nguoi_giai_quyet) REFERENCES nguoi_dung(ma_nguoi_dung)
);

-- 8. Bảng Thông báo hệ thống
CREATE TABLE IF NOT EXISTS thong_bao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tieu_de VARCHAR(200) NOT NULL,
    noi_dung TEXT NOT NULL,
    loai ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
    nguoi_nhan VARCHAR(20) NOT NULL,
    da_doc BOOLEAN DEFAULT FALSE,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (nguoi_nhan) REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
);

-- ============================================
-- DỮ LIỆU MẪU (Seed data) - Mật khẩu chung: 123456
-- ============================================

INSERT IGNORE INTO nguoi_dung (ma_nguoi_dung, ho_ten, email, mat_khau, vai_tro, so_dien_thoai, so_hieu_cong_an) VALUES
('ND-ADMIN', 'Nguyễn Văn Admin', 'admin@phatnguoi.vn', '$2b$10$z04YEefPoGr2UnW5g.aS9uGaSqO0I.PelKqY0FH4nNVSs9M/W3VP.', 'ADMIN', '0901234567', 'AD-9999'),
('ND-CSGT01', 'Đại úy Trần Quốc Bảo', 'tranbao@phatnguoi.vn', '$2b$10$z04YEefPoGr2UnW5g.aS9uGaSqO0I.PelKqY0FH4nNVSs9M/W3VP.', 'CSGT', '0912345678', 'CA-1024'),
('ND-CSGT02', 'Thượng úy Lê Thị Mai', 'lemai@phatnguoi.vn', '$2b$10$z04YEefPoGr2UnW5g.aS9uGaSqO0I.PelKqY0FH4nNVSs9M/W3VP.', 'CSGT', '0987654321', 'CA-2048'),
('ND-VHANH', 'Nguyễn Kim Vận Hành', 'operator@phatnguoi.vn', '$2b$10$z04YEefPoGr2UnW5g.aS9uGaSqO0I.PelKqY0FH4nNVSs9M/W3VP.', 'NV_VAN_HANH', '0945678901', NULL);

INSERT IGNORE INTO camera (ma_camera, ten_camera, vi_tri, kinh_do, vi_do, rtsp_url, trang_thai) VALUES
('CAM-HN-001', 'Camera Ngã tư Nguyễn Chí Thanh - Kim Mã', 'Ngã tư Nguyễn Chí Thanh - Kim Mã, Ba Đình, Hà Nội', 105.811800, 21.029800, 'rtsp://192.168.1.100/stream1', 'HOAT_DONG'),
('CAM-HN-002', 'Camera Cầu vượt Thái Hà - Chùa Bộc', 'Cầu vượt Thái Hà - Chùa Bộc, Đống Đa, Hà Nội', 105.823900, 21.009400, 'rtsp://192.168.1.101/stream1', 'HOAT_DONG'),
('CAM-HCM-001', 'Camera Ngã tư Hàng Xanh', 'Vòng xoay Hàng Xanh, Bình Thạnh, TP. Hồ Chí Minh', 106.711800, 10.801600, 'rtsp://192.168.1.102/stream1', 'HOAT_DONG'),
('CAM-HCM-002', 'Camera Hầm Thủ Thiêm - Đầu Quận 1', 'Đường dẫn hầm vượt sông Sài Gòn, Quận 1, TP. Hồ Chí Minh', 106.705800, 10.768600, 'rtsp://192.168.1.103/stream1', 'HOAT_DONG'),
('CAM-HCM-003', 'Camera Giao lộ Nguyễn Văn Linh - Nguyễn Hữu Thọ', 'Ngã tư Nguyễn Văn Linh - Nguyễn Hữu Thọ, Quận 7, TP. Hồ Chí Minh', 106.701100, 10.729700, 'rtsp://192.168.1.104/stream1', 'BAO_TRI');

INSERT IGNORE INTO chu_phuong_tien (ma_chu_xe, ho_ten, so_cccd, so_dien_thoai, email, dia_chi) VALUES
('CP-001', 'Phạm Minh Trí', '001095012345', '0961112222', 'minhtri@gmail.com', '12 Phố Huế, Bùi Thị Xuân, Hai Bà Trưng, Hà Nội'),
('CP-002', 'Trần Hữu Khang', '079096001234', '0972223333', 'huukhang@gmail.com', '456/12 Lê Văn Sỹ, Phường 2, Tân Bình, TP. Hồ Chí Minh'),
('CP-003', 'Hoàng Thu Trang', '037098005678', '0983334444', 'thutrang@yahoo.com', 'Số 8 Nguyễn Du, Quang Trung, Hà Đông, Hà Nội'),
('CP-004', 'Lê Cẩm Tú', '082099009999', '0934445555', 'camtu@gmail.com', '789 Song Hành, An Phú, Quận 2, TP. Hồ Chí Minh');

INSERT IGNORE INTO phuong_tien (bien_so, ma_chu_xe, loai_xe, hang_xe, mau_xe, nam_san_xuat) VALUES
('29A-999.99', 'CP-001', 'O_TO', 'Toyota', 'Trắng', 2021),
('30F-123.45', 'CP-003', 'O_TO', 'Mazda', 'Đỏ', 2019),
('51G-888.88', 'CP-002', 'O_TO', 'Mercedes-Benz', 'Đen', 2022),
('59H-567.89', 'CP-004', 'XE_MAY', 'Honda', 'Xanh lam', 2020),
('29S-456.78', 'CP-001', 'XE_TAI', 'Hyundai', 'Xanh lá', 2018);

INSERT IGNORE INTO vi_pham (ma_vi_pham, ma_camera, bien_so, loai_vi_pham, thoi_gian_vi_pham, toc_do_vi_pham, gioi_han_toc_do, anh_bang_chung, video_bang_chung, trang_thai) VALUES
('VP-001', 'CAM-HN-001', '29A-999.99', 'VUOT_DEN_DO', '2026-05-20 08:32:15', NULL, NULL, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800', NULL, 'DA_XAC_MINH'),
('VP-002', 'CAM-HN-002', '30F-123.45', 'QUA_TOC_DO', '2026-05-21 14:15:30', 78, 60, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800', NULL, 'DA_XAC_MINH'),
('VP-003', 'CAM-HCM-001', '51G-888.88', 'DI_NGUOC_CHIEU', '2026-05-22 23:45:02', NULL, NULL, 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=800', NULL, 'CHO_XAC_MINH'),
('VP-004', 'CAM-HCM-002', '59H-567.89', 'KHONG_DOI_MU_BAO_HIEM', '2026-05-23 17:05:40', NULL, NULL, 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=800', NULL, 'CHO_XAC_MINH'),
('VP-005', 'CAM-HN-001', '29S-456.78', 'SAI_LAN_DUONG', '2026-05-24 10:20:11', NULL, NULL, 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&q=80&w=800', NULL, 'KHONG_XAC_DINH'),
('VP-006', 'CAM-HCM-001', '51G-888.88', 'VUOT_DEN_DO', '2026-05-25 09:12:00', NULL, NULL, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800', NULL, 'CHO_XAC_MINH');

INSERT IGNORE INTO bien_ban_phat_nguoi (ma_bien_ban, ma_vi_pham, ma_nguoi_lap, ngay_lap, so_tien_phat, han_nop_phat, trang_thai_nop_phat, ngay_nop_phat, phuong_thuc_thanh_toan, ma_giao_dich) VALUES
('BB-2026-0001', 'VP-001', 'ND-CSGT01', '2026-05-21 09:00:00', 4000000.00, '2026-06-20', 'DA_NOP', '2026-05-22 10:30:00', 'Chuyển khoản Ngân hàng', 'TXN55667788'),
('BB-2026-0002', 'VP-002', 'ND-CSGT02', '2026-05-22 15:40:00', 900000.00, '2026-06-21', 'CHUA_NOP', NULL, NULL, NULL);

INSERT IGNORE INTO khieu_nai (ma_khieu_nai, ma_bien_ban, ho_ten_nguoi_gui, so_dien_thoai_nguoi_gui, noi_dung, hinh_anh_chung_minh, ngay_gui, trang_thai) VALUES
('KN-0001', 'BB-2026-0002', 'Hoàng Thu Trang', '0983334444', 'Thời điểm vi phạm xe tôi cho một người bạn mượn, tuy nhiên do xe chạy tránh xe cấp cứu nên phải đi nhanh quá tốc độ quy định. Kính mong cơ quan công an xem xét giảm nhẹ hoặc miễn trừ.', NULL, '2026-05-23 09:00:00', 'CHO_GIAI_QUYET');

INSERT IGNORE INTO thong_bao (tieu_de, noi_dung, loai, nguoi_nhan, da_doc) VALUES
('Hệ thống Phạt nguội hoạt động', 'Hệ thống giám sát giao thông AI v1.0 đã chính thức kết nối cơ sở dữ liệu.', 'success', 'ND-ADMIN', FALSE),
('Có khiếu nại mới', 'Có đơn khiếu nại mới từ công dân Hoàng Thu Trang cần xử lý.', 'warning', 'ND-CSGT02', FALSE);
