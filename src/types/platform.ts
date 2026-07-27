export type PricingRuleType =
  | "BASE"
  | "WEIGHT"
  | "DISTANCE"
  | "AREA"
  | "COD"
  | "EXPRESS"
  | "DISCOUNT";

export interface PricingRule {
  id: number;
  name: string;
  rule_type: PricingRuleType;
  amount: string;
  percent: string;
  min_weight_kg: string | null;
  max_weight_kg: string | null;
  area_name: string;
  is_active: boolean;
  priority: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface PricingQuote {
  base: string;
  weight_fee: string;
  distance_fee: string;
  area_fee: string;
  cod_fee: string;
  express_fee: string;
  discount: string;
  delivery_charge: string;
  total: string;
  applied_rules: string[];
}

export interface FinanceOverview {
  total_revenue: string;
  cod_total: string;
  cod_collected: string;
  cod_pending: string;
  pending_settlements: string;
  pending_refunds: string;
  by_branch: Array<{
    branch_id: number | null;
    branch_name: string;
    revenue: string;
    cod: string;
    parcels: number;
  }>;
}

export interface Settlement {
  id: number;
  customer: number;
  customer_name: string;
  amount: string;
  status: "PENDING" | "PROCESSING" | "PAID" | "CANCELLED";
  period_start: string | null;
  period_end: string | null;
  reference: string;
  notes: string;
  paid_at: string | null;
  created_at: string;
}

export interface Refund {
  id: number;
  parcel: number;
  tracking_number: string;
  amount: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  created_at: string;
}

export interface WalletEntry {
  id: number;
  user: number;
  username: string;
  entry_type: "CREDIT" | "DEBIT";
  amount: string;
  balance_after: string;
  reference: string;
  note: string;
  created_at: string;
}

export interface ReportsData {
  summary: {
    parcels: number;
    delivered: number;
    failed: number;
    returned: number;
    revenue: string;
    cod: string;
  };
  timeline: Array<{
    period: string | null;
    parcels: number;
    delivered: number;
    failed: number;
    returned: number;
    revenue: string;
    cod: string;
  }>;
  by_branch: Array<{
    branch_id: number | null;
    branch_name: string;
    parcels: number;
    delivered: number;
    revenue: string;
  }>;
  by_customer: Array<{
    customer_id: number | null;
    customer_name: string;
    parcels: number;
    revenue: string;
  }>;
}

export interface NotificationTemplate {
  id: number;
  name: string;
  event_key: string;
  channel: "IN_APP" | "SMS" | "EMAIL" | "PUSH" | "WHATSAPP";
  subject: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SystemSettings {
  id: number;
  company_name: string;
  company_email: string;
  company_phone: string;
  company_address: string;
  currency: string;
  language: string;
  tax_percent: string;
  deliveryman_commission_percent: string;
  invoice_prefix: string;
  barcode_enabled: boolean;
  sms_gateway_enabled: boolean;
  sms_api_key: string;
  email_gateway_enabled: boolean;
  payment_gateway_enabled: boolean;
  payment_gateway_key: string;
  branding_primary_color: string;
  updated_at: string;
}

export interface Permission {
  id: number;
  code: string;
  name: string;
  module: string;
  description: string;
}

export interface RolePermissionLink {
  id: number;
  role: number;
  permission: number;
  permission_code: string;
  permission_name: string;
  module: string;
  allowed: boolean;
}

export interface AuditLog {
  id: number;
  actor: number | null;
  actor_name: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface BackupJob {
  id: number;
  status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";
  trigger: string;
  file_path: string;
  file_size: number;
  message: string;
  created_by: number | null;
  created_by_name: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}
