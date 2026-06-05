import { fetchApi } from "./api";
import { Fine } from "../types";

export async function getAllFinesApi(filters?: { trangThaiNopPhat?: string; bienSo?: string }): Promise<Fine[]> {
  let query = "";
  if (filters) {
    const params = new URLSearchParams();
    if (filters.trangThaiNopPhat) params.append("trangThaiNopPhat", filters.trangThaiNopPhat);
    if (filters.bienSo) params.append("bienSo", filters.bienSo);
    query = "?" + params.toString();
  }
  return fetchApi<Fine[]>(`/fines${query}`);
}

export async function getFineByIdApi(id: string): Promise<Fine> {
  return fetchApi<Fine>(`/fines/${id}`);
}

export async function createFineApi(data: {
  maViPham: string;
  soTienPhat: number;
  hanNopPhat: string;
  ghiChu?: string;
}): Promise<{ success: boolean; maBienBan?: string; message: string }> {
  return fetchApi("/fines", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function payFineSimulatedApi(id: string, phuongThucThanhToan?: string): Promise<{ success: boolean; maGiaoDich?: string; message: string }> {
  return fetchApi(`/fines/pay-simulated/${id}`, {
    method: "POST",
    body: JSON.stringify({ phuongThucThanhToan })
  });
}

export interface PublicLookupResponse {
  success: boolean;
  vehicle: {
    bienSo: string;
    loaiXe: string;
    hangXe: string;
    mauXe: string;
    chuXe: string;
  } | null;
  violations: Array<{
    maViPham: string;
    loaiViPham: string;
    thoiGianViPham: string;
    anhBangChung: string;
    videoBangChung: string;
    tenCamera: string;
    viTri: string;
    trangThai: string;
  }>;
  fines: Array<{
    maBienBan: string;
    maViPham: string;
    ngayLap: string;
    soTienPhat: number;
    hanNopPhat: string;
    trangThaiNopPhat: string;
    ngayNopPhat?: string;
    loaiViPham: string;
    tenCamera: string;
    viTri: string;
  }>;
}

export async function lookupPlateApi(plate: string): Promise<PublicLookupResponse> {
  return fetchApi<PublicLookupResponse>(`/fines/lookup/${plate}`);
}

export async function createAppealApi(data: {
  maBienBan: string;
  hoTenNguoiGui: string;
  soDienThoaiNguoiGui: string;
  noiDung: string;
}): Promise<{ success: boolean; maKhieuNai?: string; message: string }> {
  return fetchApi("/appeals", {
    method: "POST",
    body: JSON.stringify(data)
  });
}
