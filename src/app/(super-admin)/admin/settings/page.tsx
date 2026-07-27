"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CreditCard,
  Globe2,
  Mail,
  MessageSquare,
  Palette,
  Percent,
  Save,
  ScanBarcode,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  ProfileTabs,
  SettingsToggle,
  TabPanel,
} from "@/components/account/ProfileStudio";
import {
  Button,
  FormGrid,
  PageShell,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/primitives";
import { settingsService } from "@/services/platform";
import type { SystemSettings } from "@/types/platform";

type FormValues = {
  company_name: string;
  company_email: string;
  company_phone: string;
  company_address: string;
  currency: string;
  language: string;
  tax_percent: string;
  deliveryman_commission_percent: string;
  invoice_prefix: string;
  barcode_enabled: string;
  sms_gateway_enabled: string;
  sms_api_key: string;
  email_gateway_enabled: string;
  payment_gateway_enabled: string;
  payment_gateway_key: string;
  branding_primary_color: string;
};

const SWATCHES = ["#7a1020", "#0f766e", "#1d4ed8", "#b45309", "#4c1d95", "#0a0607"];

function toForm(data: SystemSettings): FormValues {
  return {
    company_name: data.company_name,
    company_email: data.company_email,
    company_phone: data.company_phone,
    company_address: data.company_address,
    currency: data.currency,
    language: data.language,
    tax_percent: data.tax_percent,
    deliveryman_commission_percent: data.deliveryman_commission_percent,
    invoice_prefix: data.invoice_prefix,
    barcode_enabled: data.barcode_enabled ? "true" : "false",
    sms_gateway_enabled: data.sms_gateway_enabled ? "true" : "false",
    sms_api_key: data.sms_api_key,
    email_gateway_enabled: data.email_gateway_enabled ? "true" : "false",
    payment_gateway_enabled: data.payment_gateway_enabled ? "true" : "false",
    payment_gateway_key: data.payment_gateway_key,
    branding_primary_color: data.branding_primary_color,
  };
}

export default function SettingsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState("company");
  const settingsQuery = useQuery({
    queryKey: ["platform", "settings"],
    queryFn: () => settingsService.get(),
  });

  const form = useForm<FormValues>();
  const watch = form.watch();

  useEffect(() => {
    if (settingsQuery.data) form.reset(toForm(settingsQuery.data));
  }, [settingsQuery.data, form]);

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) =>
      settingsService.update({
        company_name: values.company_name,
        company_email: values.company_email,
        company_phone: values.company_phone,
        company_address: values.company_address,
        currency: values.currency,
        language: values.language,
        tax_percent: values.tax_percent,
        deliveryman_commission_percent: values.deliveryman_commission_percent,
        invoice_prefix: values.invoice_prefix,
        barcode_enabled: values.barcode_enabled === "true",
        sms_gateway_enabled: values.sms_gateway_enabled === "true",
        sms_api_key: values.sms_api_key,
        email_gateway_enabled: values.email_gateway_enabled === "true",
        payment_gateway_enabled: values.payment_gateway_enabled === "true",
        payment_gateway_key: values.payment_gateway_key,
        branding_primary_color: values.branding_primary_color,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["platform", "settings"] });
    },
  });

  const brandColor = watch.branding_primary_color || "#7a1020";

  return (
    <PageShell
      title="System Settings"
      description="Tune Corvora’s company identity, Bangladesh localization, and live integrations."
      actions={
        <Button
          type="button"
          disabled={saveMutation.isPending || settingsQuery.isLoading}
          onClick={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <Save className="h-4 w-4" />
          {saveMutation.isPending ? "Saving…" : "Save changes"}
        </Button>
      }
    >
      {settingsQuery.isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading control room…</p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <div className="relative overflow-hidden rounded-[calc(var(--radius)+4px)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]">
            <div
              className="absolute inset-0 opacity-90"
              style={{
                background: `linear-gradient(115deg, ${brandColor} 0%, #1c0b0f 55%, #0a0607 100%)`,
              }}
            />
            <div className="relative grid gap-5 px-5 py-6 md:grid-cols-[1.2fr_0.8fr] md:px-7">
              <div className="text-white">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
                  <Sparkles className="h-3.5 w-3.5" />
                  Control room
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
                  {watch.company_name || "Corvora Bangladesh"}
                </h2>
                <p className="mt-2 max-w-lg text-sm text-white/75">
                  {watch.company_address || "Gulshan Avenue, Dhaka"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">
                    {watch.currency || "BDT"}
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">
                    {watch.language || "bn-en"}
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">
                    Invoice {watch.invoice_prefix || "CV"}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 self-end">
                {[
                  { label: "Tax", value: `${watch.tax_percent || "0"}%`, icon: Percent },
                  {
                    label: "Rider cut",
                    value: `${watch.deliveryman_commission_percent || "0"}%`,
                    icon: CreditCard,
                  },
                  {
                    label: "SMS",
                    value: watch.sms_gateway_enabled === "true" ? "Live" : "Off",
                    icon: MessageSquare,
                  },
                  {
                    label: "Payments",
                    value: watch.payment_gateway_enabled === "true" ? "Live" : "Off",
                    icon: CreditCard,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-[var(--radius-sm)] border border-white/15 bg-black/25 px-3 py-2.5 backdrop-blur"
                  >
                    <card.icon className="mb-2 h-3.5 w-3.5 text-white/70" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55">
                      {card.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">{card.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ProfileTabs
            active={tab}
            onChange={setTab}
            layoutId="settings-tab-pill"
            tabs={[
              { id: "company", label: "Company", icon: Building2 },
              { id: "locale", label: "Localization", icon: Globe2 },
              { id: "integrations", label: "Integrations", icon: MessageSquare },
            ]}
          />

          {saveMutation.isSuccess ? (
            <p className="text-sm font-medium text-[var(--success)]">
              Settings saved successfully.
            </p>
          ) : null}

          <TabPanel active={tab} id="company">
            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-5">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">
                    Company profile
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">
                    Public identity for invoices, emails, and support.
                  </p>
                </div>
                <FormGrid>
                  <TextField label="Company name" {...form.register("company_name")} />
                  <TextField label="Company email" type="email" {...form.register("company_email")} />
                  <TextField label="Company phone" {...form.register("company_phone")} />
                  <TextField label="Invoice prefix" {...form.register("invoice_prefix")} />
                </FormGrid>
                <TextAreaField label="Company address" {...form.register("company_address")} />
              </div>

              <div className="space-y-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-5">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">
                    Brand signal
                  </h3>
                </div>
                <TextField label="Primary color" {...form.register("branding_primary_color")} />
                <div className="flex flex-wrap gap-2">
                  {SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => form.setValue("branding_primary_color", color, { shouldDirty: true })}
                      className={`h-9 w-9 rounded-full border-2 transition ${
                        brandColor.toLowerCase() === color.toLowerCase()
                          ? "border-[var(--foreground)] scale-110"
                          : "border-transparent"
                      }`}
                      style={{ background: color }}
                      aria-label={`Use ${color}`}
                    />
                  ))}
                </div>
                <div
                  className="h-24 rounded-[var(--radius)] border border-[var(--border)]"
                  style={{
                    background: `linear-gradient(135deg, ${brandColor}, #1c0b0f)`,
                  }}
                />
                <SettingsToggle
                  label="Barcode scanning"
                  hint="Enable parcel barcode workflows at hubs"
                  checked={watch.barcode_enabled === "true"}
                  onChange={(next) =>
                    form.setValue("barcode_enabled", next ? "true" : "false", {
                      shouldDirty: true,
                    })
                  }
                />
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <ScanBarcode className="h-3.5 w-3.5" />
                  Currently {watch.barcode_enabled === "true" ? "enabled" : "disabled"}
                </div>
              </div>
            </div>
          </TabPanel>

          <TabPanel active={tab} id="locale">
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)] md:p-5">
              <div className="mb-4">
                <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">
                  Localization & pricing
                </h3>
                <p className="mt-0.5 text-sm text-[var(--muted)]">
                  Defaults for Bangladesh operations and rider payouts.
                </p>
              </div>
              <FormGrid>
                <SelectField label="Currency" {...form.register("currency")}>
                  <option value="BDT">BDT — Bangladeshi Taka</option>
                  <option value="USD">USD</option>
                </SelectField>
                <SelectField label="Language" {...form.register("language")}>
                  <option value="bn-en">Bangla + English</option>
                  <option value="en">English</option>
                  <option value="bn">Bangla</option>
                </SelectField>
                <TextField label="Tax %" {...form.register("tax_percent")} />
                <TextField
                  label="Deliveryman commission %"
                  {...form.register("deliveryman_commission_percent")}
                />
              </FormGrid>
            </div>
          </TabPanel>

          <TabPanel active={tab} id="integrations">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-semibold">SMS gateway</h3>
                </div>
                <SettingsToggle
                  label="SMS notifications"
                  hint="OTP and delivery alerts"
                  checked={watch.sms_gateway_enabled === "true"}
                  onChange={(next) =>
                    form.setValue("sms_gateway_enabled", next ? "true" : "false", {
                      shouldDirty: true,
                    })
                  }
                />
                <TextField label="SMS API key" {...form.register("sms_api_key")} />
              </div>

              <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-semibold">Email gateway</h3>
                </div>
                <SettingsToggle
                  label="Transactional email"
                  hint="Receipts and settlement mail"
                  checked={watch.email_gateway_enabled === "true"}
                  onChange={(next) =>
                    form.setValue("email_gateway_enabled", next ? "true" : "false", {
                      shouldDirty: true,
                    })
                  }
                />
              </div>

              <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow)]">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-semibold">Payment gateway</h3>
                </div>
                <SettingsToggle
                  label="Online payments"
                  hint="bKash / card settlements"
                  checked={watch.payment_gateway_enabled === "true"}
                  onChange={(next) =>
                    form.setValue("payment_gateway_enabled", next ? "true" : "false", {
                      shouldDirty: true,
                    })
                  }
                />
                <TextField
                  label="Payment gateway key"
                  {...form.register("payment_gateway_key")}
                />
              </div>
            </div>
          </TabPanel>
        </form>
      )}
    </PageShell>
  );
}
