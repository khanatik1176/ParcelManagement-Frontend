import { api } from "@/lib/axios";
import type { Role } from "@/types/auth";

export const rolesService = {
  async list(): Promise<Role[]> {
    const { data } = await api.get<Role[]>("/api/roles/");
    return data;
  },
};
