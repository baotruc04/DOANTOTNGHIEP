# Hệ Thống Quản Lý Phạt Nguội Quốc Gia

Hệ thống quản lý và tra cứu vi phạm giao thông tự động qua Camera AI. Bao gồm phân hệ tra cứu công cộng cho người dân và phần mềm quản lý cho Cán bộ CSGT.

## Yêu Cầu Hệ Thống

- Node.js (v18 trở lên)
- MySQL (v8.0 trở lên)

## Cách Vận Hành Dự Án

### 1. Cấu hình Cơ sở dữ liệu (Database)

Đảm bảo bạn đã cài đặt MySQL và đang chạy. Dự án sử dụng cơ sở dữ liệu có tên `phat_nguoi_db`.

Các thông tin kết nối CSDL được lưu trong file `server/.env`. Mặc định:
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Baotruc2004!
DB_NAME=phat_nguoi_db
DB_PORT=3306
JWT_SECRET=phatnguoi_jwt_secret_key_2026
```

### 2. Khởi chạy Server (Backend)

Mở một Terminal (hoặc Command Prompt) mới và chạy các lệnh sau:

```bash
cd server
npm install
npm run dev
```

Server sẽ chạy ở địa chỉ: `http://localhost:5001`

### 3. Khởi chạy Client (Frontend)

Mở một Terminal khác (giữ nguyên Terminal của Server) và chạy các lệnh sau:

```bash
cd client
npm install
npm run dev
```

Client sẽ chạy ở địa chỉ: `http://localhost:8080`. Bạn có thể mở trình duyệt và truy cập vào đường dẫn này.

## Tài Khoản Đăng Nhập Hệ Thống (Dành Cho Cán Bộ)

Mật khẩu chung cho tất cả các tài khoản mặc định dưới đây là: **`123456`**

Dưới đây là các tài khoản mặc định theo vai trò:

| Vai trò | Email đăng nhập | Quyền hạn |
| :--- | :--- | :--- |
| **Quản trị viên (ADMIN)** | `admin@phatnguoi.vn` | Toàn quyền quản trị: thêm/sửa/xóa tài khoản, camera, xe, vi phạm. |
| **Cảnh sát giao thông (CSGT)** | `tranbao@phatnguoi.vn` <br> `lemai@phatnguoi.vn` | Duyệt lỗi vi phạm, xử lý khiếu nại, ra quyết định phạt, quản lý biên bản. |
| **Nhân viên vận hành AI** | `operator@phatnguoi.vn` | Theo dõi hệ thống camera, báo cáo bảo trì, xem danh sách vi phạm thô. |

*Lưu ý: Đối với người dân tra cứu, chỉ cần nhập biển số xe (VD: `29A-999.99`) ở trang chủ ngoài cùng mà không cần đăng nhập.*
