import { api } from "@/lib/axios";
import type { ApiEnvelope, Parcel } from "@/types/auth";

export interface ReceiverDashboard {
  incoming: number;
  out_for_delivery: number;
  delivered: number;
  returned: number;
  failed: number;
  pending_cod: string;
}

export interface ReceiverProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
}

function unwrapList<T>(data: { results?: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : (data.results ?? []);
}

export const receiverService = {
  async dashboard(): Promise<ReceiverDashboard> {
    const { data } = await api.get<ApiEnvelope<ReceiverDashboard>>(
      "/api/receiver/dashboard/",
    );
    if (!data.data) throw new Error("Failed to load dashboard");
    return data.data;
  },

  async profile(): Promise<ReceiverProfile> {
    const { data } = await api.get<ApiEnvelope<ReceiverProfile>>("/api/receiver/profile/");
    if (!data.data) throw new Error("Failed to load profile");
    return data.data;
  },

  async updateProfile(payload: Record<string, string>) {
    const { data } = await api.patch<ApiEnvelope<ReceiverProfile>>(
      "/api/receiver/profile/",
      payload,
    );
    return data.data!;
  },

  async changePassword(current_password: string, new_password: string) {
    await api.post("/api/receiver/profile/change-password/", {
      current_password,
      new_password,
    });
  },

  async listParcels(params?: { search?: string; status?: string }) {
    const { data } = await api.get("/api/receiver/parcels/", { params });
    return unwrapList<Parcel>(data);
  },

  async getParcel(id: number) {
    const { data } = await api.get<Parcel>(`/api/receiver/parcels/${id}/`);
    return data;
  },

  async track(tracking_number: string) {
    const { data } = await api.post<ApiEnvelope<Parcel>>("/api/receiver/track/", {
      tracking_number,
    });
    if (!data.data) throw new Error("Parcel not found");
    return data.data;
  },

  async confirm(id: number, otp?: string, note?: string) {
    const { data } = await api.post<Parcel>(`/api/receiver/parcels/${id}/confirm/`, {
      otp,
      note,
    });
    return data;
  },

  async refuse(id: number, reason: string, note?: string) {
    const { data } = await api.post<Parcel>(`/api/receiver/parcels/${id}/refuse/`, {
      reason,
      note,
    });
    return data;
  },

  async feedback(id: number, rating: number, comment?: string) {
    const { data } = await api.post(`/api/receiver/parcels/${id}/feedback/`, {
      rating,
      comment,
    });
    return data;
  },

  async notifications() {
    const { data } = await api.get<
      ApiEnvelope<
        Array<{ id: number; title: string; body: string; is_read: boolean; created_at: string }>
      >
    >("/api/receiver/notifications/");
    return data.data ?? [];
  },

  async markNotificationsRead() {
    await api.patch("/api/receiver/notifications/");
  },
};
