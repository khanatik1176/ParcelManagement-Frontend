export type RoleCode =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "CUSTOMER"
  | "DELIVERY_MAN"
  | "RECEIVER";

export interface Role {
  id: number;
  code: RoleCode;
  name: string;
  description: string;
  is_active: boolean;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role | null;
  branch: number | null;
  branch_name?: string | null;
  phone: string;
  is_active?: boolean;
  is_suspended?: boolean;
  date_joined?: string;
  last_login?: string | null;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: unknown;
}

export interface Branch {
  id: number;
  name: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  coverage_area: string;
  manager: number | null;
  manager_name: string | null;
  status: "ACTIVE" | "INACTIVE";
  created_at: string;
  updated_at: string;
}

export type ParcelStatus =
  | "PENDING"
  | "PICKED"
  | "RECEIVED_AT_HUB"
  | "ASSIGNED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "HOLD"
  | "CANCELLED";

export interface ParcelEvent {
  id: number;
  status: string;
  note: string;
  created_by: number | null;
  created_by_name: string | null;
  created_at: string;
}

export interface Parcel {
  id: number;
  tracking_number: string;
  sender: number;
  sender_name: string;
  customer: number | null;
  branch: number | null;
  branch_name: string | null;
  manager: number | null;
  manager_name: string | null;
  deliveryman: number | null;
  deliveryman_name: string | null;
  recipient_name: string;
  recipient_address: string;
  recipient_phone: string;
  recipient_alt_phone?: string;
  recipient_area?: string;
  recipient_landmark?: string;
  status: ParcelStatus;
  weight_kg: string | null;
  product_type?: string;
  description?: string;
  declared_value?: string;
  delivery_instruction?: string;
  delivery_charge: string;
  cod_amount: string;
  notes: string;
  is_deleted?: boolean;
  assignment_status?: string | null;
  events?: ParcelEvent[];
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  parcels: {
    total: number;
    today: number;
    pending_deliveries: number;
    delivered: number;
    failed: number;
  };
  finance: {
    total_revenue: string;
    cod_collection: string;
  };
  users: {
    managers: number;
    deliverymen: number;
    customers: number;
  };
  branches: {
    total: number;
    active: number;
  };
  branch_performance: Array<{
    branch_id: number | null;
    branch_name: string;
    total: number;
    delivered: number;
  }>;
  monthly_reports: Array<{
    month: string | null;
    parcels: number;
    revenue: string;
  }>;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
