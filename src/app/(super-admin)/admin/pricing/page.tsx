"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import {
  Button,
  FormGrid,
  PageShell,
  SelectField,
  TextField,
} from "@/components/ui/primitives";
import { pricingService } from "@/services/platform";
import type { PricingRule, PricingRuleType } from "@/types/platform";

type FormValues = {
  name: string;
  rule_type: PricingRuleType;
  amount: string;
  percent: string;
  area_name: string;
  priority: string;
  notes: string;
  is_active: string;
};

type QuoteForm = {
  weight_kg: string;
  distance_km: string;
  area: string;
  cod_amount: string;
  express: string;
};

const RULE_TYPES: PricingRuleType[] = [
  "BASE",
  "WEIGHT",
  "DISTANCE",
  "AREA",
  "COD",
  "EXPRESS",
  "DISCOUNT",
];

const emptyForm: FormValues = {
  name: "",
  rule_type: "BASE",
  amount: "0",
  percent: "0",
  area_name: "",
  priority: "100",
  notes: "",
  is_active: "true",
};

export default function PricingPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [editing, setEditing] = useState<PricingRule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PricingRule | null>(null);
  const [quoteResult, setQuoteResult] = useState<string | null>(null);

  const rulesQuery = useQuery({
    queryKey: ["platform", "pricing"],
    queryFn: () => pricingService.list(),
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const quoteForm = useForm<QuoteForm>({
    defaultValues: {
      weight_kg: "1",
      distance_km: "5",
      area: "",
      cod_amount: "0",
      express: "false",
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (rule: PricingRule) => {
    setEditing(rule);
    form.reset({
      name: rule.name,
      rule_type: rule.rule_type,
      amount: rule.amount,
      percent: rule.percent,
      area_name: rule.area_name,
      priority: String(rule.priority),
      notes: rule.notes,
      is_active: rule.is_active ? "true" : "false",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    form.reset(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        name: values.name,
        rule_type: values.rule_type,
        amount: values.amount,
        percent: values.percent,
        area_name: values.area_name,
        priority: Number(values.priority) || 100,
        notes: values.notes,
        is_active: values.is_active === "true",
      };
      if (editing) return pricingService.update(editing.id, payload);
      return pricingService.create(payload);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["platform", "pricing"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => pricingService.remove(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await qc.invalidateQueries({ queryKey: ["platform", "pricing"] });
    },
  });

  const quoteMutation = useMutation({
    mutationFn: (values: QuoteForm) =>
      pricingService.quote({
        weight_kg: Number(values.weight_kg) || 0,
        distance_km: Number(values.distance_km) || 0,
        area: values.area,
        cod_amount: Number(values.cod_amount) || 0,
        express: values.express === "true",
      }),
    onSuccess: (data) => {
      setQuoteResult(
        `Delivery ${data.delivery_charge} · COD fee ${data.cod_fee} · Total ${data.total}`,
      );
    },
  });

  const rules = rulesQuery.data ?? [];

  return (
    <PageShell
      title="Pricing Management"
      description="Configure delivery, COD, weight, and express rules."
      actions={
        <>
          <Button type="button" variant="ghost" onClick={() => setQuoteOpen(true)}>
            Quote tester
          </Button>
          <Button type="button" onClick={openCreate}>
            Add rule
          </Button>
        </>
      }
    >
      <DataTable
        columns={["Name", "Type", "Amount", "%", "Active", ""]}
        colSpan={6}
        loading={rulesQuery.isLoading}
        isEmpty={!rules.length}
        empty="No pricing rules yet."
      >
        {rules.map((rule) => (
          <tr key={rule.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <p className="font-medium">{rule.name}</p>
              {rule.notes ? (
                <p className="text-xs text-[var(--muted)]">{rule.notes}</p>
              ) : null}
            </Td>
            <Td>
              <Badge tone="accent">{rule.rule_type}</Badge>
            </Td>
            <Td>{rule.amount}</Td>
            <Td>{rule.percent}</Td>
            <Td>
              <Badge tone={rule.is_active ? "success" : "neutral"}>
                {rule.is_active ? "Active" : "Off"}
              </Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="Edit" onClick={() => openEdit(rule)}>
                  Edit
                </IconButton>
                <IconButton danger title="Delete" onClick={() => setDeleteTarget(rule)}>
                  Delete
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit ${editing.name}` : "New pricing rule"}
        description="Rules are applied by priority when quoting a delivery charge."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="pricing-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="pricing-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <FormGrid>
            <TextField label="Name" {...form.register("name", { required: true })} />
            <SelectField label="Type" {...form.register("rule_type")}>
              {RULE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
            <TextField label="Amount" type="number" step="0.01" {...form.register("amount")} />
            <TextField label="Percent" type="number" step="0.01" {...form.register("percent")} />
            <TextField label="Area name" {...form.register("area_name")} />
            <TextField label="Priority" type="number" {...form.register("priority")} />
            <TextField label="Notes" {...form.register("notes")} />
            <SelectField label="Active" {...form.register("is_active")}>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </SelectField>
          </FormGrid>
        </form>
      </Modal>

      <Modal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        title="Quote tester"
        description="Simulate a delivery charge with the active rules."
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setQuoteOpen(false)}>
              Close
            </Button>
            <Button type="submit" form="quote-form" disabled={quoteMutation.isPending}>
              {quoteMutation.isPending ? "Calculating…" : "Calculate"}
            </Button>
          </>
        }
      >
        <form
          id="quote-form"
          className="space-y-3"
          onSubmit={quoteForm.handleSubmit((v) => quoteMutation.mutate(v))}
        >
          <FormGrid>
            <TextField label="Weight (kg)" type="number" {...quoteForm.register("weight_kg")} />
            <TextField
              label="Distance (km)"
              type="number"
              {...quoteForm.register("distance_km")}
            />
            <TextField label="Area" {...quoteForm.register("area")} />
            <TextField label="COD amount" type="number" {...quoteForm.register("cod_amount")} />
            <SelectField label="Express" {...quoteForm.register("express")}>
              <option value="false">No</option>
              <option value="true">Yes</option>
            </SelectField>
          </FormGrid>
          {quoteResult ? (
            <div className="rounded-md bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--accent)]">
              {quoteResult}
            </div>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete pricing rule?"
        description={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </PageShell>
  );
}
