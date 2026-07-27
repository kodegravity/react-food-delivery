import { apiClient } from "./client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@/types/auth";

export const authApi = {
  login: async (body: LoginRequest): Promise<AuthResponse> =>
    (await apiClient.post<AuthResponse>("/auth/login", body)).data,
  register: async (body: RegisterRequest): Promise<AuthResponse> =>
    (await apiClient.post<AuthResponse>("/auth/register", body)).data,
};

