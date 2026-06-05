import { fetchApi } from "./api";
import { User } from "../types";

export interface LoginResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
}

export async function loginApi(credentials: { email: string; password: string }): Promise<LoginResponse> {
  try {
    return await fetchApi<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });
  } catch (err: any) {
    return { success: false, message: err.message || "Lỗi kết nối máy chủ." };
  }
}

export async function logoutApi(): Promise<void> {
  await fetchApi("/auth/logout", { method: "POST" });
}

export async function changePasswordApi(data: { userId: string; currentPassword: string; newPassword: string }) {
  return fetchApi<{ success: boolean; message: string }>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(data)
  });
}
