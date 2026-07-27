import { api } from "@/lib/axios";
import type { ApiEnvelope, Parcel } from "@/types/auth";

export interface DeliverymanDashboard {
  assigned_parcels: number;
  delivered_today: number;
  pending: number;
  failed: number;
  earnings_total: string;
  cod_collected_today: string;
}

export interface DeliverymanProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  profile?: {
    vehicle_type: string;
    vehicle_number: string;
    emergency_contact: string;
  };
}

export interface RouteData {
  stops: Array<{
    tracking_number: string;
    recipient_name: string;
    address: string;
    area: string;
  }>;
  estimated_distance_km: number;
  estimated_time_minutes: number;
  maps_url: string;
}

function unwrapList<T>(data: { results?: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : (data.results ?? []);
}

export const deliverymanService = {
  async dashboard(): Promise<DeliverymanDashboard> {
    const { data } = await api.get<ApiEnvelope<DeliverymanDashboard>>(
      "/api/deliveryman/dashboard/",
    );
    if (!data.data) throw new Error("Failed to load dashboard");
    return data.data;
  },

  async profile(): Promise<DeliverymanProfile> {
    const { data } = await api.get<ApiEnvelope<DeliverymanProfile>>(
      "/api/deliveryman/profile/",
    );
    if (!data.data) throw new Error("Failed to load profile");
    return data.data;
  },

  async updateProfile(payload: Record<string, string>) {
    const { data } = await api.patch<ApiEnvelope<DeliverymanProfile>>(
      "/api/deliveryman/profile/",
      payload,
    );
    return data.data!;
  },

  async updateVehicle(payload: Record<string, string>) {
    const { data } = await api.patch<ApiEnvelope<DeliverymanProfile>>(
      "/api/deliveryman/profile/vehicle/",
      payload,
    );
    return data.data!;
  },

  async changePassword(current_password: string, new_password: string) {
    await api.post("/api/deliveryman/profile/change-password/", {
      current_password,
      new_password,
    });
  },

  async listParcels(params?: { status?: string }) {
    const { data } = await api.get("/api/deliveryman/parcels/", { params });
    return unwrapList<Parcel & { assignment_status?: string }>(data);
  },

  async getParcel(id: number) {
    const { data } = await api.get(`/api/deliveryman/parcels/${id}/`);
    return data;
  },

  async acceptParcel(id: number) {
    const { data } = await api.post(`/api/deliveryman/parcels/${id}/accept/`);
    return data;
  },

  async rejectParcel(id: number, reason?: string) {
    const { data } = await api.post(`/api/deliveryman/parcels/${id}/reject/`, { reason });
    return data;
  },

  async updateStatus(id: number, status: string, note?: string) {
    const { data } = await api.post(`/api/deliveryman/parcels/${id}/update-status/`, {
      status,
      note,
    });
    return data;
  },

  async collectCod(id: number, amount_received: string, proof_note?: string) {
    const { data } = await api.post(`/api/deliveryman/parcels/${id}/collect-cod/`, {
      amount_received,
      proof_note,
    });
    return data;
  },

  async returnParcel(id: number, reason: string, note?: string) {
    const { data } = await api.post(`/api/deliveryman/parcels/${id}/return/`, {
      reason,
      note,
    });
    return data;
  },

  async uploadProof(id: number, payload: Record<string, unknown>) {
    await api.post(`/api/deliveryman/parcels/${id}/upload-proof/`, payload);
  },

  async route(): Promise<RouteData> {
    const { data } = await api.get<ApiEnvelope<RouteData>>("/api/deliveryman/route/");
    if (!data.data) throw new Error("Failed to load route");
    return data.data;
  },

  async codSummary() {
    const { data } = await api.get<ApiEnvelope<{ total_collected: string; records: unknown[] }>>(
      "/api/deliveryman/cod/",
    );
    if (!data.data) throw new Error("Failed to load COD");
    return data.data;
  },

  async earnings() {
    const { data } = await api.get<ApiEnvelope<Record<string, string>>>(
      "/api/deliveryman/earnings/",
    );
    if (!data.data) throw new Error("Failed to load earnings");
    return data.data;
  },

  async attendance() {
    const { data } = await api.get<ApiEnvelope<unknown[]>>("/api/deliveryman/attendance/");
    return data.data ?? [];
  },

  async checkIn(lat?: number, lng?: number) {
    const { data } = await api.post("/api/deliveryman/attendance/", {
      action: "check_in",
      lat,
      lng,
    });
    return data;
  },

  async checkOut(lat?: number, lng?: number) {
    const { data } = await api.post("/api/deliveryman/attendance/", {
      action: "check_out",
      lat,
      lng,
    });
    return data;
  },
};
