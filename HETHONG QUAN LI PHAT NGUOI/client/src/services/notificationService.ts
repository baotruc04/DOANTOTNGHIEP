import { fetchApi } from "./api";
import { SystemNotification } from "../types";

export async function getNotificationsApi(): Promise<SystemNotification[]> {
  return fetchApi<SystemNotification[]>("/notifications");
}

export async function markAsReadApi(id: number | "all"): Promise<{ success: boolean; message: string }> {
  return fetchApi(`/notifications/${id}/read`, {
    method: "PUT"
  });
}
