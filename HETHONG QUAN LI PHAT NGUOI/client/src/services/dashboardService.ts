import { fetchApi } from "./api";

export interface DashboardStats {
  success: boolean;
  summary: {
    totalCameras: number;
    activeCameras: number;
    errorCameras: number;
    totalViolations: number;
    pendingViolations: number;
    totalPaidAmount: number;
    totalUnpaidAmount: number;
  };
  typesBreakdown: Array<{
    name: string;
    code: string;
    value: number;
  }>;
  monthlyStats: Array<{
    name: string;
    count: number;
  }>;
  recentViolations: Array<{
    maViPham: string;
    bienSo: string;
    loaiViPham: string;
    thoiGianViPham: string;
    tenCamera: string;
    viTri: string;
    trangThai: string;
    anhBangChung: string;
  }>;
}

export async function getDashboardStatsApi(): Promise<DashboardStats> {
  return fetchApi<DashboardStats>("/dashboard/stats");
}
