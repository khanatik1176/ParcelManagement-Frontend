import { api } from "@/lib/axios";
import type { ApiEnvelope, LoginResponse, User } from "@/types/auth";

export interface LoginPayload {
  username: string;
  password: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/api/auth/login/", payload);
    return data;
  },

  async refresh(refresh: string): Promise<{ access: string }> {
    const { data } = await api.post<{ access: string }>("/api/auth/refresh/", {
      refresh,
    });
    return data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<ApiEnvelope<User>>("/api/auth/me/");
    if (!data.data) {
      throw new Error("Unable to load current user");
    }
    return data.data;
  },
};
