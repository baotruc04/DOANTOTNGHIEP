import { fetchApi } from "./api";
import { Camera } from "../types";

export async function getAllCamerasApi(): Promise<Camera[]> {
  return fetchApi<Camera[]>("/cameras");
}

export async function getCameraByIdApi(id: string): Promise<Camera> {
  return fetchApi<Camera>(`/cameras/${id}`);
}

export async function createCameraApi(data: Partial<Camera>): Promise<{ success: boolean; camera?: Camera; message?: string }> {
  return fetchApi("/cameras", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function updateCameraApi(id: string, data: Partial<Camera>): Promise<{ success: boolean; camera?: Camera; message?: string }> {
  return fetchApi(`/cameras/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
  });
}

export async function deleteCameraApi(id: string): Promise<{ success: boolean; message: string }> {
  return fetchApi(`/cameras/${id}`, {
    method: "DELETE"
  });
}
