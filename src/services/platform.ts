import { api } from "@/lib/axios";
import type { ApiEnvelope, Paginated, Role } from "@/types/auth";
import type {
  AuditLog,
  BackupJob,
  FinanceOverview,
  NotificationTemplate,
  Permission,
  PricingQuote,
  PricingRule,
  Refund,
  ReportsData,
  RolePermissionLink,
  Settlement,
  SystemSettings,
  WalletEntry,
} from "@/types/platform";

function unwrapList<T>(data: Paginated<T> | T[]): T[] {
  return Array.isArray(data) ? data : data.results;
}

export const pricingService = {
  async list() {
    const { data } = await api.get<Paginated<PricingRule> | PricingRule[]>(
      "/api/platform/pricing/",
    );
    return unwrapList(data);
  },
  async create(payload: Partial<PricingRule>) {
    const { data } = await api.post<PricingRule>("/api/platform/pricing/", payload);
    return data;
  },
  async update(id: number, payload: Partial<PricingRule>) {
    const { data } = await api.patch<PricingRule>(`/api/platform/pricing/${id}/`, payload);
    return data;
  },
  async remove(id: number) {
    await api.delete(`/api/platform/pricing/${id}/`);
  },
  async quote(payload: {
    weight_kg?: number;
    distance_km?: number;
    area?: string;
    cod_amount?: number;
    express?: boolean;
  }) {
    const { data } = await api.post<ApiEnvelope<PricingQuote>>(
      "/api/platform/pricing/quote/",
      payload,
    );
    if (!data.data) throw new Error("Quote failed");
    return data.data;
  },
};

export const financeService = {
  async overview() {
    const { data } = await api.get<ApiEnvelope<FinanceOverview>>("/api/platform/finance/");
    if (!data.data) throw new Error("Failed to load finance");
    return data.data;
  },
  async settlements() {
    const { data } = await api.get<Paginated<Settlement> | Settlement[]>(
      "/api/platform/settlements/",
    );
    return unwrapList(data);
  },
  async createSettlement(payload: Partial<Settlement>) {
    const { data } = await api.post<Settlement>("/api/platform/settlements/", payload);
    return data;
  },
  async markSettlementPaid(id: number) {
    const { data } = await api.post<Settlement>(
      `/api/platform/settlements/${id}/mark-paid/`,
    );
    return data;
  },
  async refunds() {
    const { data } = await api.get<Paginated<Refund> | Refund[]>("/api/platform/refunds/");
    return unwrapList(data);
  },
  async createRefund(payload: { parcel: number; amount: string; reason: string }) {
    const { data } = await api.post<Refund>("/api/platform/refunds/", payload);
    return data;
  },
  async approveRefund(id: number) {
    const { data } = await api.post<Refund>(`/api/platform/refunds/${id}/approve/`);
    return data;
  },
  async wallet(userId?: number) {
    const { data } = await api.get<Paginated<WalletEntry> | WalletEntry[]>(
      "/api/platform/wallet/",
      { params: userId ? { user: userId } : undefined },
    );
    return unwrapList(data);
  },
};

export const reportsService = {
  async get(params?: {
    from?: string;
    to?: string;
    branch?: string;
    period?: string;
  }) {
    const { data } = await api.get<ApiEnvelope<ReportsData>>("/api/platform/reports/", {
      params,
    });
    if (!data.data) throw new Error("Failed to load reports");
    return data.data;
  },
  async exportCsv(params?: {
    from?: string;
    to?: string;
    branch?: string;
    period?: string;
  }) {
    const { data } = await api.get("/api/platform/reports/", {
      params: { ...params, export: "csv" },
      responseType: "blob",
    });
    return data as Blob;
  },
};

export const notificationAdminService = {
  async list() {
    const { data } = await api.get<
      Paginated<NotificationTemplate> | NotificationTemplate[]
    >("/api/platform/notification-templates/");
    return unwrapList(data);
  },
  async create(payload: Partial<NotificationTemplate>) {
    const { data } = await api.post<NotificationTemplate>(
      "/api/platform/notification-templates/",
      payload,
    );
    return data;
  },
  async update(id: number, payload: Partial<NotificationTemplate>) {
    const { data } = await api.patch<NotificationTemplate>(
      `/api/platform/notification-templates/${id}/`,
      payload,
    );
    return data;
  },
  async remove(id: number) {
    await api.delete(`/api/platform/notification-templates/${id}/`);
  },
  async send(payload: {
    user_id: number;
    event_key: string;
    context?: Record<string, string>;
  }) {
    const { data } = await api.post<ApiEnvelope<{ created: number }>>(
      "/api/platform/notification-templates/send/",
      payload,
    );
    return data.data;
  },
};

export const settingsService = {
  async get() {
    const { data } = await api.get<ApiEnvelope<SystemSettings>>("/api/platform/settings/");
    if (!data.data) throw new Error("Failed to load settings");
    return data.data;
  },
  async update(payload: Partial<SystemSettings>) {
    const { data } = await api.patch<ApiEnvelope<SystemSettings>>(
      "/api/platform/settings/",
      payload,
    );
    if (!data.data) throw new Error("Failed to update settings");
    return data.data;
  },
};

export type AdminRole = Role & { permissions: RolePermissionLink[] };

export const rolesAdminService = {
  async list() {
    const { data } = await api.get<AdminRole[]>("/api/platform/roles/");
    return data;
  },
  async update(id: number, payload: Partial<Role>) {
    const { data } = await api.patch<AdminRole>(`/api/platform/roles/${id}/`, payload);
    return data;
  },
  async permissions() {
    const { data } = await api.get<Permission[]>("/api/platform/roles/permissions/");
    return data;
  },
  async setPermissions(
    roleId: number,
    permissions: Array<{ permission: number; allowed: boolean }>,
  ) {
    const { data } = await api.post<AdminRole>(
      `/api/platform/roles/${roleId}/set-permissions/`,
      { permissions },
    );
    return data;
  },
};

export const auditService = {
  async list(params?: { search?: string; action?: string }) {
    const { data } = await api.get<Paginated<AuditLog> | AuditLog[]>(
      "/api/platform/audit-logs/",
      { params },
    );
    return unwrapList(data);
  },
};

export const backupService = {
  async list() {
    const { data } = await api.get<Paginated<BackupJob> | BackupJob[]>(
      "/api/platform/backups/",
    );
    return unwrapList(data);
  },
  async run() {
    const { data } = await api.post<BackupJob>("/api/platform/backups/run/");
    return data;
  },
};
