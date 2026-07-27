"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { Button, FormGrid, PageShell, Panel, SelectField, TextAreaField, TextField } from "@/components/ui/primitives";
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
  const settingsQuery = useQuery({
    queryKey: ["platform", "settings"],
    queryFn: () => settingsService.get(),
  });

  const form = useForm<FormValues>();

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

  return (
    <PageShell title="System Settings" description="Company profile, localization, and integration toggles.">
      {settingsQuery.isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : (
        <form
          className="max-w-4xl space-y-4"
          onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <Panel className="space-y-3 p-4">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Company profile
            </h2>
            <FormGrid>
              <TextField label="Company name" {...form.register("company_name")} />
              <TextField label="Company email" type="email" {...form.register("company_email")} />
              <TextField label="Company phone" {...form.register("company_phone")} />
              <TextField label="Invoice prefix" {...form.register("invoice_prefix")} />
            </FormGrid>
            <TextAreaField label="Company address" {...form.register("company_address")} />
          </Panel>

          <Panel className="space-y-3 p-4">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Localization & pricing
            </h2>
            <FormGrid>
              <TextField label="Currency" {...form.register("currency")} />
              <TextField label="Language" {...form.register("language")} />
              <TextField label="Tax %" {...form.register("tax_percent")} />
              <TextField
                label="Deliveryman commission %"
                {...form.register("deliveryman_commission_percent")}
              />
              <TextField label="Brand color" {...form.register("branding_primary_color")} />
              <SelectField label="Barcode enabled" {...form.register("barcode_enabled")}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </SelectField>
            </FormGrid>
          </Panel>

          <Panel className="space-y-3 p-4">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Integrations
            </h2>
            <FormGrid>
              <SelectField label="SMS gateway" {...form.register("sms_gateway_enabled")}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </SelectField>
              <TextField label="SMS API key" {...form.register("sms_api_key")} />
              <SelectField label="Email gateway" {...form.register("email_gateway_enabled")}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </SelectField>
              <SelectField label="Payment gateway" {...form.register("payment_gateway_enabled")}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </SelectField>
              <TextField label="Payment gateway key" {...form.register("payment_gateway_key")} />
            </FormGrid>
          </Panel>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : "Save settings"}
            </Button>
            {saveMutation.isSuccess ? (
              <span className="text-sm text-[var(--success)]">Saved.</span>
            ) : null}
          </div>
        </form>
      )}
    </PageShell>
  );
}
