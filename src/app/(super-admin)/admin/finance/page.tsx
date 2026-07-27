"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, StatCard, TextField } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { customerService, parcelService } from "@/services/admin";
import { financeService } from "@/services/platform";

type SettlementForm = {
  customer: string;
  amount: string;
  reference: string;
  notes: string;
};

type RefundForm = {
  parcel: string;
  amount: string;
  reason: string;
};

export default function FinancePage() {
  const qc = useQueryClient();
  const [settlementModal, setSettlementModal] = useState(false);
  const [refundModal, setRefundModal] = useState(false);

  const overviewQuery = useQuery({
    queryKey: ["platform", "finance"],
    queryFn: () => financeService.overview(),
  });
  const settlementsQuery = useQuery({
    queryKey: ["platform", "settlements"],
    queryFn: () => financeService.settlements(),
  });
  const refundsQuery = useQuery({
    queryKey: ["platform", "refunds"],
    queryFn: () => financeService.refunds(),
  });
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: () => customerService.list(),
  });
  const parcelsQuery = useQuery({
    queryKey: ["parcels"],
    queryFn: () => parcelService.list(),
  });

  const settlementForm = useForm<SettlementForm>({
    defaultValues: { customer: "", amount: "", reference: "", notes: "" },
  });
  const refundForm = useForm<RefundForm>({
    defaultValues: { parcel: "", amount: "", reason: "" },
  });

  const createSettlement = useMutation({
    mutationFn: (values: SettlementForm) =>
      financeService.createSettlement({
        customer: Number(values.customer),
        amount: values.amount,
        reference: values.reference,
        notes: values.notes,
      }),
    onSuccess: async () => {
      settlementForm.reset();
      setSettlementModal(false);
      await qc.invalidateQueries({ queryKey: ["platform"] });
    },
  });

  const paySettlement = useMutation({
    mutationFn: (id: number) => financeService.markSettlementPaid(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["platform"] });
    },
  });

  const createRefund = useMutation({
    mutationFn: (values: RefundForm) =>
      financeService.createRefund({
        parcel: Number(values.parcel),
        amount: values.amount,
        reason: values.reason,
      }),
    onSuccess: async () => {
      refundForm.reset();
      setRefundModal(false);
      await qc.invalidateQueries({ queryKey: ["platform"] });
    },
  });

  const approveRefund = useMutation({
    mutationFn: (id: number) => financeService.approveRefund(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["platform"] });
    },
  });

  const data = overviewQuery.data;
  const settlements = settlementsQuery.data ?? [];
  const refunds = refundsQuery.data ?? [];

  return (
    <PageShell title="Financial Management" description="Track platform revenue, settlements, and refunds.">
      {overviewQuery.isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : data ? (
        <Stagger className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <StaggerItem>
            <StatCard label="Total revenue" value={data.total_revenue} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="COD collected" value={data.cod_collected} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="COD pending" value={data.cod_pending} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Pending settlements" value={data.pending_settlements} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Pending refunds" value={data.pending_refunds} />
          </StaggerItem>
        </Stagger>
      ) : null}

      <div className="grid gap-3 xl:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Settlements
            </h2>
            <Button type="button" size="sm" onClick={() => setSettlementModal(true)}>
              Create settlement
            </Button>
          </div>
          <DataTable
            columns={["Customer", "Amount", "Status", ""]}
            colSpan={4}
            loading={settlementsQuery.isLoading}
            isEmpty={!settlements.length}
            empty="No settlements yet."
          >
            {settlements.map((s) => (
              <tr key={s.id} className="transition hover:bg-[var(--surface-muted)]/60">
                <Td>{s.customer_name}</Td>
                <Td>{s.amount}</Td>
                <Td>
                  <Badge tone={s.status === "PAID" ? "success" : "warning"}>{s.status}</Badge>
                </Td>
                <Td>
                  {s.status !== "PAID" ? (
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => paySettlement.mutate(s.id)}
                    >
                      Mark paid
                    </Button>
                  ) : null}
                </Td>
              </tr>
            ))}
          </DataTable>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Refunds
            </h2>
            <Button type="button" size="sm" onClick={() => setRefundModal(true)}>
              Create refund
            </Button>
          </div>
          <DataTable
            columns={["Parcel", "Amount", "Status", ""]}
            colSpan={4}
            loading={refundsQuery.isLoading}
            isEmpty={!refunds.length}
            empty="No refunds yet."
          >
            {refunds.map((r) => (
              <tr key={r.id} className="transition hover:bg-[var(--surface-muted)]/60">
                <Td>{r.tracking_number}</Td>
                <Td>{r.amount}</Td>
                <Td>
                  <Badge tone={r.status === "PENDING" ? "warning" : "success"}>{r.status}</Badge>
                </Td>
                <Td>
                  {r.status === "PENDING" ? (
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => approveRefund.mutate(r.id)}
                    >
                      Approve
                    </Button>
                  ) : null}
                </Td>
              </tr>
            ))}
          </DataTable>
        </div>
      </div>

      <Modal
        open={settlementModal}
        onClose={() => setSettlementModal(false)}
        title="Create settlement"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setSettlementModal(false)}>
              Cancel
            </Button>
            <Button type="submit" form="settlement-form" disabled={createSettlement.isPending}>
              {createSettlement.isPending ? "Creating…" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="settlement-form"
          className="space-y-3"
          onSubmit={settlementForm.handleSubmit((v) => createSettlement.mutate(v))}
        >
          <FormGrid>
            <SelectField label="Customer" {...settlementForm.register("customer", { required: true })}>
              <option value="">Select…</option>
              {(customersQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.username}
                </option>
              ))}
            </SelectField>
            <TextField label="Amount" {...settlementForm.register("amount", { required: true })} />
            <TextField label="Reference" {...settlementForm.register("reference")} />
            <TextField label="Notes" {...settlementForm.register("notes")} />
          </FormGrid>
        </form>
      </Modal>

      <Modal
        open={refundModal}
        onClose={() => setRefundModal(false)}
        title="Create refund"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setRefundModal(false)}>
              Cancel
            </Button>
            <Button type="submit" form="refund-form" disabled={createRefund.isPending}>
              {createRefund.isPending ? "Creating…" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="refund-form"
          className="space-y-3"
          onSubmit={refundForm.handleSubmit((v) => createRefund.mutate(v))}
        >
          <FormGrid>
            <SelectField label="Parcel" {...refundForm.register("parcel", { required: true })}>
              <option value="">Select…</option>
              {(parcelsQuery.data ?? []).slice(0, 50).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.tracking_number}
                </option>
              ))}
            </SelectField>
            <TextField label="Amount" {...refundForm.register("amount", { required: true })} />
            <TextField label="Reason" {...refundForm.register("reason", { required: true })} />
          </FormGrid>
        </form>
      </Modal>
    </PageShell>
  );
}
