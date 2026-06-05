import { fetchApi } from "./api";
import { Appeal } from "../types";

export async function getAllAppealsApi(): Promise<Appeal[]> {
  return fetchApi<Appeal[]>("/appeals");
}

export async function createAppealApi(data: {
  maBienBan: string;
  hoTenNguoiGui: string;
  soDienThoaiNguoiGui: string;
  noiDung: string;
  hinhAnhChungMinh?: string;
}): Promise<{ success: boolean; message: string }> {
  return fetchApi("/appeals", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function resolveAppealApi(id: string, decision: { trangThai: "CHAP_NHAN" | "BAC_BO"; ketQuaGiaiQuyet?: string }): Promise<{ success: boolean; message: string }> {
  return fetchApi(`/appeals/resolve/${id}`, {
    method: "PUT",
    body: JSON.stringify(decision)
  });
}
