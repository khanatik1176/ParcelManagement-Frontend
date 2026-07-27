import { api } from "@/lib/axios";
import type { ApiEnvelope, Parcel, ParcelStatus } from "@/types/auth";

export interface CustomerDashboard {
  active_parcels: number;
  delivered_parcels: number;
  returned_parcels: number;
  pending_parcels: number;
  cod_balance: string;
  monthly_summary: Array<{ month: string | null; parcels: number }>;
}

export interface CustomerProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  profile?: {
    business_name: string;
    bank_name: string;
    bank_account: string;
    pickup_address: string;
  };
}

export interface SupportTicket {
  id: number;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export interface Pickup {
  id: number;
  address: string;
  scheduled_at: string;
  status: string;
  notes: string;
  parcel: number | null;
  created_at: string;
}

function unwrapList<T>(data: { results?: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : (data.results ?? []);
}

export const customerService = {
  async dashboard(): Promise<CustomerDashboard> {
    const { data } = await api.get<ApiEnvelope<CustomerDashboard>>("/api/customer/dashboard/");
    if (!data.data) throw new Error("Failed to load dashboard");
    return data.data;
  },

  async profile(): Promise<CustomerProfile> {
    const { data } = await api.get<ApiEnvelope<CustomerProfile>>("/api/customer/profile/");
    if (!data.data) throw new Error("Failed to load profile");
    return data.data;
  },

  async updateProfile(payload: Record<string, string>) {
    const { data } = await api.patch<ApiEnvelope<CustomerProfile>>(
      "/api/customer/profile/",
      payload,
    );
    return data.data!;
  },

  async updateBusiness(payload: Record<string, string>) {
    const { data } = await api.patch<ApiEnvelope<CustomerProfile>>(
      "/api/customer/profile/business/",
      payload,
    );
    return data.data!;
  },

  async changePassword(current_password: string, new_password: string) {
    await api.post("/api/customer/profile/change-password/", {
      current_password,
      new_password,
    });
  },

  async listParcels(params?: { search?: string; status?: string }) {
    const { data } = await api.get("/api/customer/parcels/", { params });
    return unwrapList<Parcel>(data);
  },

  async getParcel(id: number) {
    const { data } = await api.get<Parcel>(`/api/customer/parcels/${id}/`);
    return data;
  },

  async createParcel(payload: Record<string, unknown>) {
    const { data } = await api.post<Parcel>("/api/customer/parcels/", payload);
    return data;
  },

  async updateParcel(id: number, payload: Record<string, unknown>) {
    const { data } = await api.patch<Parcel>(`/api/customer/parcels/${id}/`, payload);
    return data;
  },

  async cancelParcel(id: number) {
    const { data } = await api.post<Parcel>(`/api/customer/parcels/${id}/cancel/`);
    return data;
  },

  async duplicateParcel(id: number) {
    const { data } = await api.post<Parcel>(`/api/customer/parcels/${id}/duplicate/`);
    return data;
  },

  async listPickups() {
    const { data } = await api.get("/api/customer/pickups/");
    return unwrapList<Pickup>(data);
  },

  async createPickup(payload: Record<string, unknown>) {
    const { data } = await api.post<Pickup>("/api/customer/pickups/", payload);
    return data;
  },

  async cancelPickup(id: number) {
    const { data } = await api.post<Pickup>(`/api/customer/pickups/${id}/cancel/`);
    return data;
  },

  async reschedulePickup(id: number, scheduled_at: string) {
    const { data } = await api.post<Pickup>(`/api/customer/pickups/${id}/reschedule/`, {
      scheduled_at,
    });
    return data;
  },

  async payments() {
    const { data } = await api.get<
      ApiEnvelope<{
        cod_payments: string;
        delivery_charges: string;
        wallet_balance: string;
        settlements: Array<{
          id?: number;
          amount?: string;
          status?: string;
          reference?: string;
          paid_at?: string | null;
          created_at?: string;
          tracking_number?: string;
          cod_amount?: string;
        }>;
        cod_parcels: Array<{
          tracking_number: string;
          cod_amount: string;
          status: string;
        }>;
      }>
    >("/api/customer/payments/");
    if (!data.data) throw new Error("Failed to load payments");
    return data.data;
  },

  async listSupport() {
    const { data } = await api.get("/api/customer/support/");
    return unwrapList<SupportTicket>(data);
  },

  async createSupport(payload: { subject: string; message: string }) {
    const { data } = await api.post<SupportTicket>("/api/customer/support/", payload);
    return data;
  },

  async notifications() {
    const { data } = await api.get<ApiEnvelope<Array<{ id: number; title: string; body: string; is_read: boolean; created_at: string }>>>(
      "/api/customer/notifications/",
    );
    return data.data ?? [];
  },
};

export type { ParcelStatus };
