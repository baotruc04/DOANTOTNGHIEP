import { fetchApi } from "./api";
import { Vehicle } from "../types";

export async function getAllVehiclesApi(): Promise<Vehicle[]> {
  return fetchApi<Vehicle[]>("/vehicles");
}

export async function getVehicleByPlateApi(plate: string): Promise<Vehicle> {
  return fetchApi<Vehicle>(`/vehicles/${plate}`);
}

export async function createVehicleApi(data: any): Promise<{ success: boolean; vehicle?: Vehicle; message?: string }> {
  return fetchApi("/vehicles", {
    method: "POST",
    body: JSON.stringify(data)
  });
}
