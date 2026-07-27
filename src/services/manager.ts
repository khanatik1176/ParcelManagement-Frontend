import { api } from "@/lib/axios";
import type { ApiEnvelope, Paginated, Parcel, ParcelStatus, User } from "@/types/auth";

export interface ManagerDashboard {
  branch: { id: number; name: string; code: string };
  parcels: {
    today: number;
    pending_pickup: number;
    pending_delivery: number;
    delivered: number;
    returned: number;
    failed: number;
  };
  today_income: string;
  deliverymen_performance: Array<{
    id: number;
    username: string;
    assigned: number;
    delivered: number;
    failed: number;
  }>;
}

export interface ManagerMonitoring {
  current_deliveries: Parcel[];
  pending_deliveries: Parcel[];
  failed_deliveries: Parcel[];
  return_parcels: Parcel[];
}

export interface Pickup {
  id: number;
  branch: number;
  customer: number | null;
  customer_name: string | null;
  parcel: number | null;
  parcel_tracking: string | null;
  deliveryman: number | null;
  deliveryman_name: string | null;
  address: string;
  scheduled_at: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: number;
  branch: number;
  parcel: number | null;
  parcel_tracking: string | null;
  customer: number | null;
  customer_name: string | null;
  complaint_type: "DELIVERY" | "CUSTOMER";
  subject: string;
  description: string;
  status: string;
  resolution_note: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryItem {
  id: number;
  branch: number;
  parcel: number;
  tracking_number: string;
  rack: string;
  warehouse_location: string;
  direction: "INCOMING" | "OUTGOING" | "STORED";
  notes: string;
}

function unwrapList<T>(data: Paginated<T> | T[]): T[] {
  return Array.isArray(data) ? data : data.results;
}

export const managerService = {
  async dashboard(): Promise<ManagerDashboard> {
    const { data } = await api.get<ApiEnvelope<ManagerDashboard>>(
      "/api/manager/dashboard/",
    );
    if (!data.data) throw new Error("Failed to load manager dashboard");
    return data.data;
  },

  async monitoring(): Promise<ManagerMonitoring> {
    const { data } = await api.get<ApiEnvelope<ManagerMonitoring>>(
      "/api/manager/monitoring/",
    );
    if (!data.data) throw new Error("Failed to load monitoring");
    return data.data;
  },

  async deliverymen(): Promise<User[]> {
    const { data } = await api.get<User[]>("/api/manager/deliverymen/");
    return data;
  },

  async listParcels(params?: { search?: string; status?: string }) {
    const { data } = await api.get<Paginated<Parcel> | Parcel[]>(
      "/api/manager/parcels/",
      { params },
    );
    return unwrapList(data);
  },

  async getParcel(id: number) {
    const { data } = await api.get<Parcel>(`/api/manager/parcels/${id}/`);
    return data;
  },

  async createParcel(payload: Record<string, unknown>) {
    const { data } = await api.post<Parcel>("/api/manager/parcels/", payload);
    return data;
  },

  async updateParcel(id: number, payload: Record<string, unknown>) {
    const { data } = await api.patch<Parcel>(`/api/manager/parcels/${id}/`, payload);
    return data;
  },

  async cancelParcel(id: number) {
    const { data } = await api.post<Parcel>(`/api/manager/parcels/${id}/cancel/`);
    return data;
  },

  async assignDeliveryman(id: number, deliveryman_id: number, note?: string) {
    const { data } = await api.post<Parcel>(
      `/api/manager/parcels/${id}/assign-deliveryman/`,
      { deliveryman_id, note },
    );
    return data;
  },

  async bulkAssign(parcel_ids: number[], deliveryman_id: number) {
    const { data } = await api.post<ApiEnvelope<{ updated: number }>>(
      "/api/manager/parcels/bulk-assign/",
      { parcel_ids, deliveryman_id },
    );
    return data;
  },

  async autoAssign() {
    const { data } = await api.post<ApiEnvelope<{ updated: number }>>(
      "/api/manager/parcels/auto-assign/",
    );
    return data;
  },

  async listCustomers(params?: { search?: string }) {
    const { data } = await api.get<Paginated<User> | User[]>(
      "/api/manager/customers/",
      { params },
    );
    return unwrapList(data);
  },

  async createCustomer(payload: Record<string, unknown>) {
    const { data } = await api.post<User>("/api/manager/customers/", payload);
    return data;
  },

  async updateCustomer(id: number, payload: Record<string, unknown>) {
    const { data } = await api.patch<User>(`/api/manager/customers/${id}/`, payload);
    return data;
  },

  async customerParcels(id: number) {
    const { data } = await api.get<Parcel[]>(`/api/manager/customers/${id}/parcels/`);
    return data;
  },

  async listPickups() {
    const { data } = await api.get<Paginated<Pickup> | Pickup[]>("/api/manager/pickups/");
    return unwrapList(data);
  },

  async createPickup(payload: Record<string, unknown>) {
    const { data } = await api.post<Pickup>("/api/manager/pickups/", payload);
    return data;
  },

  async updatePickup(id: number, payload: Record<string, unknown>) {
    const { data } = await api.patch<Pickup>(`/api/manager/pickups/${id}/`, payload);
    return data;
  },

  async assignPickup(id: number, deliveryman_id: number) {
    const { data } = await api.post<Pickup>(`/api/manager/pickups/${id}/assign/`, {
      deliveryman_id,
    });
    return data;
  },

  async reschedulePickup(id: number, scheduled_at: string, notes?: string) {
    const { data } = await api.post<Pickup>(`/api/manager/pickups/${id}/reschedule/`, {
      scheduled_at,
      notes,
    });
    return data;
  },

  async cod() {
    const { data } = await api.get<ApiEnvelope<{
      collected_total: string;
      pending_total: string;
      collected: Parcel[];
      pending: Parcel[];
    }>>("/api/manager/cod/");
    if (!data.data) throw new Error("Failed to load COD");
    return data.data;
  },

  async reports() {
    const { data } = await api.get<ApiEnvelope<Record<string, unknown>>>(
      "/api/manager/reports/",
    );
    if (!data.data) throw new Error("Failed to load reports");
    return data.data;
  },

  async listComplaints() {
    const { data } = await api.get<Paginated<Complaint> | Complaint[]>(
      "/api/manager/complaints/",
    );
    return unwrapList(data);
  },

  async createComplaint(payload: Record<string, unknown>) {
    const { data } = await api.post<Complaint>("/api/manager/complaints/", payload);
    return data;
  },

  async resolveComplaint(id: number, resolution_note: string) {
    const { data } = await api.post<Complaint>(
      `/api/manager/complaints/${id}/resolve/`,
      { resolution_note },
    );
    return data;
  },

  async closeComplaint(id: number) {
    const { data } = await api.post<Complaint>(`/api/manager/complaints/${id}/close/`);
    return data;
  },

  async listInventory(params?: { direction?: string }) {
    const { data } = await api.get<Paginated<InventoryItem> | InventoryItem[]>(
      "/api/manager/inventory/",
      { params },
    );
    return unwrapList(data);
  },

  async createInventory(payload: Record<string, unknown>) {
    const { data } = await api.post<InventoryItem>("/api/manager/inventory/", payload);
    return data;
  },
};

export type { ParcelStatus };
