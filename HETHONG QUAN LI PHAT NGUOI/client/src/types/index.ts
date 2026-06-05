export type UserRole = "ADMIN" | "CSGT" | "NV_VAN_HANH";

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Quản trị viên",
  CSGT: "Cảnh sát Giao thông",
  NV_VAN_HANH: "Nhân viên Vận hành"
};

export interface User {
  maNguoiDung: string;
  hoTen: string;
  email: string;
  vaiTro: UserRole;
  soDienThoai?: string;
  soHieuCongAn?: string;
  trangThai: boolean;
  ngayTao?: string;
}

export type CameraStatus = "HOAT_DONG" | "BAO_TRI" | "NGUNG_HOAT_DONG";

export const CAMERA_STATUS_LABELS: Record<CameraStatus, string> = {
  HOAT_DONG: "Đang hoạt động",
  BAO_TRI: "Đang bảo trì",
  NGUNG_HOAT_DONG: "Ngừng hoạt động"
};

export interface Camera {
  maCamera: string;
  tenCamera: string;
  viTri: string;
  kinhDo: number;
  viDo: number;
  rtspUrl?: string;
  trangThai: CameraStatus;
  ngayTao?: string;
  ngayCapNhat?: string;
}

export interface Owner {
  hoTen: string;
  soCccd: string;
  soDienThoai: string;
  email?: string;
  diaChi: string;
}

export interface Vehicle {
  bienSo: string;
  maChuXe: string;
  loaiXe: "O_TO" | "XE_MAY" | "XE_TAI" | "XE_KHACH";
  hangXe: string;
  mauXe: string;
  namSanXuat?: number;
  chuXe?: Owner;
}

export type ViolationType = "VUOT_DEN_DO" | "QUA_TOC_DO" | "DI_NGUOC_CHIEU" | "SAI_LAN_DUONG" | "KHONG_DOI_MU_BAO_HIEM";

export const VIOLATION_TYPE_LABELS: Record<ViolationType, string> = {
  VUOT_DEN_DO: "Vượt đèn đỏ",
  QUA_TOC_DO: "Chạy quá tốc độ",
  DI_NGUOC_CHIEU: "Đi ngược chiều",
  SAI_LAN_DUONG: "Sai làn đường",
  KHONG_DOI_MU_BAO_HIEM: "Không đội mũ bảo hiểm"
};

export type ViolationStatus = "CHO_XAC_MINH" | "DA_XAC_MINH" | "KHONG_XAC_DINH" | "DA_HUY";

export const VIOLATION_STATUS_LABELS: Record<ViolationStatus, string> = {
  CHO_XAC_MINH: "Chờ xác minh",
  DA_XAC_MINH: "Đã xác minh vi phạm",
  KHONG_XAC_DINH: "Không xác định vi phạm",
  DA_HUY: "Đã hủy bỏ"
};

export interface Violation {
  maViPham: string;
  maCamera: string;
  tenCamera: string;
  viTri: string;
  bienSo: string;
  loaiViPham: ViolationType;
  thoiGianViPham: string;
  tocDoViPham?: number;
  gioiHanTocDo?: number;
  anhBangChung: string;
  videoBangChung?: string;
  trangThai: ViolationStatus;
  ngayTao?: string;
  chuXe?: {
    hoTen: string;
    soDienThoai: string;
    diaChi: string;
  } | null;
}

export type FineStatus = "CHUA_NOP" | "DA_NOP" | "QUA_HAN" | "DANG_KHIEU_NAI";

export const FINE_STATUS_LABELS: Record<FineStatus, string> = {
  CHUA_NOP: "Chưa nộp phạt",
  DA_NOP: "Đã nộp phạt",
  QUA_HAN: "Quá hạn nộp phạt",
  DANG_KHIEU_NAI: "Đang khiếu nại"
};

export interface Fine {
  maBienBan: string;
  maViPham: string;
  maNguoiLap: string;
  hoTenNguoiLap: string;
  ngayLap: string;
  soTienPhat: number;
  hanNopPhat: string;
  trangThaiNopPhat: FineStatus;
  ngayNopPhat?: string;
  phuongThucThanhToan?: string;
  maGiaoDich?: string;
  ghiChu?: string;
  viPham: {
    maViPham: string;
    bienSo: string;
    loaiViPham: ViolationType;
    thoiGianViPham: string;
    anhBangChung: string;
    videoBangChung?: string;
    tenCamera: string;
    viTri: string;
  };
  chuXe?: Owner | null;
}

export type AppealStatus = "CHO_GIAI_QUYET" | "CHAP_NHAN" | "BAC_BO";

export const APPEAL_STATUS_LABELS: Record<AppealStatus, string> = {
  CHO_GIAI_QUYET: "Chờ giải quyết",
  CHAP_NHAN: "Chấp nhận khiếu nại",
  BAC_BO: "Bác bỏ khiếu nại"
};

export interface Appeal {
  maKhieuNai: string;
  maBienBan: string;
  hoTenNguoiGui: string;
  soDienThoaiNguoiGui: string;
  noiDung: string;
  hinhAnhChungMinh?: string;
  ngayGui: string;
  trangThai: AppealStatus;
  nguoiGiaiQuyet?: string;
  hoTenNguoiGiaiQuyet?: string;
  ngayGiaiQuyet?: string;
  ketQuaGiaiQuyet?: string;
  fine: {
    maBienBan: string;
    soTienPhat: number;
    trangThaiNopPhat: FineStatus;
    bienSo: string;
    loaiViPham: ViolationType;
    thoiGianViPham: string;
    viTri: string;
  };
}

export interface SystemNotification {
  id: number;
  tieuDe: string;
  noiDung: string;
  loai: "info" | "success" | "warning" | "error";
  nguoiNhan: string;
  daDoc: boolean;
  ngayTao: string;
}
