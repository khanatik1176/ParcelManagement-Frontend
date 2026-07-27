import axios from "axios";

import { env } from "@/lib/env";

export const publicApi = axios.create({
  baseURL: env.apiUrl,
  headers: { "Content-Type": "application/json" },
});

export type PublicQuote = {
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
  currency?: string;
};

export type PublicTrack = {
  tracking_number: string;
  status: string;
  recipient_name: string;
  recipient_area: string;
  recipient_address: string;
  branch_name: string | null;
  cod_amount: string;
  delivery_charge: string;
  created_at: string;
  updated_at: string;
  events: Array<{ status: string; note: string; created_at: string }>;
};

export const publicService = {
  async quote(payload: {
    weight_kg?: number;
    distance_km?: number;
    area?: string;
    cod_amount?: number;
    express?: boolean;
  }) {
    const { data } = await publicApi.post<{ success: boolean; data: PublicQuote }>(
      "/api/platform/public/quote/",
      payload,
    );
    if (!data.data) throw new Error("Quote failed");
    return data.data;
  },
  async track(tracking_number: string) {
    const { data } = await publicApi.post<{
      success: boolean;
      data: PublicTrack | null;
      error?: string;
    }>("/api/platform/public/track/", { tracking_number });
    if (!data.data) throw new Error(data.error || "Parcel not found");
    return data.data;
  },
};
