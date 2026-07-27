import { api } from "@/lib/axios";
import type {
  ApiEnvelope,
  Branch,
  DashboardStats,
  Paginated,
  Parcel,
  ParcelStatus,
  User,
} from "@/types/auth";

export const dashboardService = {
  async superAdmin(): Promise<DashboardStats> {
    const { data } = await api.get<ApiEnvelope<DashboardStats>>(
      "/api/dashboard/superadmin/",
    );
    if (!data.data) throw new Error("Failed to load dashboard");
    return data.data;
  },
};

export const branchService = {
  async list(params?: { search?: string; status?: string }) {
    const { data } = await api.get<Paginated<Branch> | Branch[]>("/api/branches/", {
      params,
    });
    return Array.isArray(data) ? data : data.results;
  },
  async create(payload: Partial<Branch>) {
    const { data } = await api.post<Branch>("/api/branches/", payload);
    return data;
  },
  async update(id: number, payload: Partial<Branch>) {
    const { data } = await api.patch<Branch>(`/api/branches/${id}/`, payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/api/branches/${id}/`);
  },
};

type UserCreatePayload = {
  username: string;
  email?: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  branch?: number | null;
};

type UserUpdatePayload = {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  branch?: number | null;
  is_active?: boolean;
  is_suspended?: boolean;
};

function userResource(path: string) {
  return {
    async list(params?: { search?: string }) {
      const { data } = await api.get<Paginated<User> | User[]>(`/api/users/${path}/`, {
        params,
      });
      return Array.isArray(data) ? data : data.results;
    },
    async create(payload: UserCreatePayload) {
      const { data } = await api.post<User>(`/api/users/${path}/`, payload);
      return data;
    },
    async update(id: number, payload: UserUpdatePayload) {
      const { data } = await api.patch<User>(`/api/users/${path}/${id}/`, payload);
      return data;
    },
    async remove(id: number) {
      await api.delete(`/api/users/${path}/${id}/`);
    },
    async resetPassword(id: number, password: string) {
      await api.post(`/api/users/${path}/${id}/reset-password/`, { password });
    },
    async suspend(id: number) {
      const { data } = await api.post<User>(`/api/users/${path}/${id}/suspend/`);
      return data;
    },
    async activate(id: number) {
      const { data } = await api.post<User>(`/api/users/${path}/${id}/activate/`);
      return data;
    },
  };
}

export const managerService = userResource("managers");
export const deliverymanService = userResource("deliverymen");
export const customerService = userResource("customers");
export const receiverAdminService = userResource("receivers");

export const parcelService = {
  async list(params?: {
    search?: string;
    status?: ParcelStatus | string;
    branch?: number | string;
    include_deleted?: string;
  }) {
    const { data } = await api.get<Paginated<Parcel> | Parcel[]>("/api/parcels/", {
      params,
    });
    return Array.isArray(data) ? data : data.results;
  },
  async get(id: number) {
    const { data } = await api.get<Parcel>(`/api/parcels/${id}/`);
    return data;
  },
  async create(payload: Record<string, unknown>) {
    const { data } = await api.post<Parcel>("/api/parcels/", payload);
    return data;
  },
  async update(id: number, payload: Record<string, unknown>) {
    const { data } = await api.patch<Parcel>(`/api/parcels/${id}/`, payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/api/parcels/${id}/`);
  },
  async forceStatus(id: number, status: ParcelStatus, note?: string) {
    const { data } = await api.post<Parcel>(`/api/parcels/${id}/force-status/`, {
      status,
      note,
    });
    return data;
  },
  async cancel(id: number) {
    const { data } = await api.post<Parcel>(`/api/parcels/${id}/cancel/`);
    return data;
  },
  async restore(id: number) {
    const { data } = await api.post<Parcel>(`/api/parcels/${id}/restore/`);
    return data;
  },
};
