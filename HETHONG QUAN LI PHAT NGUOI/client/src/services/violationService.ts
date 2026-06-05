import { fetchApi } from "./api";
import { Violation } from "../types";

export async function getAllViolationsApi(filters?: { trangThai?: string; maCamera?: string; loaiViPham?: string; bienSo?: string }): Promise<Violation[]> {
  let query = "";
  if (filters) {
    const params = new URLSearchParams();
    if (filters.trangThai) params.append("trangThai", filters.trangThai);
    if (filters.maCamera) params.append("maCamera", filters.maCamera);
    if (filters.loaiViPham) params.append("loaiViPham", filters.loaiViPham);
    if (filters.bienSo) params.append("bienSo", filters.bienSo);
    query = "?" + params.toString();
  }
  return fetchApi<Violation[]>(`/violations${query}`);
}

export async function getViolationByIdApi(id: string): Promise<Violation> {
  return fetchApi<Violation>(`/violations/${id}`);
}

export async function simulateViolationApi(data: {
  maCamera: string;
  bienSo?: string;
  loaiViPham: string;
  tocDoViPham?: number;
  gioiHanTocDo?: number;
  anhBangChung: string;
  videoBangChung?: string;
}): Promise<{ success: boolean; violation?: Violation; message?: string }> {
  return fetchApi("/violations/simulate", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function updateViolationStatusApi(id: string, trangThai: string): Promise<{ success: boolean; message: string }> {
  return fetchApi(`/violations/${id}`, {
    method: "PUT",
    body: JSON.stringify({ trangThai })
  });
}
