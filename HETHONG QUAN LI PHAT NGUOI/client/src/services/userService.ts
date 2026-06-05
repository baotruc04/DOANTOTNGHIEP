import { fetchApi } from "./api";
import { User } from "../types";

export async function getAllUsersApi(): Promise<User[]> {
  return fetchApi<User[]>("/users");
}

export async function getUserByIdApi(id: string): Promise<User> {
  return fetchApi<User>(`/users/${id}`);
}

export async function createUserApi(data: Partial<User> & { matKhau: string }): Promise<{ success: boolean; user?: User; message?: string }> {
  return fetchApi("/users", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export async function updateUserApi(id: string, data: Partial<User>): Promise<{ success: boolean; message?: string }> {
  return fetchApi(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
  });
}

export async function deleteUserApi(id: string): Promise<{ success: boolean; message?: string }> {
  return fetchApi(`/users/${id}`, {
    method: "DELETE"
  });
}
