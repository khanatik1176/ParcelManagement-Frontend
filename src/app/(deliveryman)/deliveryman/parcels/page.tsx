"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

const STATUSES = ["PICKED", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED", "RETURNED", "HOLD"];

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  PENDING: "neutral",
  PICKED: "accent",
  OUT_FOR_DELIVERY: "accent",
  DELIVERED: "success",
  FAILED: "danger",
  RETURNED: "warning",
  HOLD: "warning",
};

export default function DeliverymanParcelsPage() {
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [codTarget, setCodTarget] = useState<number | null>(null);
  const [codAmount, setCodAmount] = useState("");

  const parcelsQuery = useQuery({
    queryKey: ["deliveryman", "parcels"],
    queryFn: () => deliverymanService.listParcels(),
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      extra,
    }: {
      id: number;
      action: string;
      extra?: Record<string, string>;
    }) => {
      if (action === "accept") return deliverymanService.acceptParcel(id);
      if (action === "reject") return deliverymanService.rejectParcel(id, extra?.reason);
      if (action === "status") {
        return deliverymanService.updateStatus(id, extra!.status, extra?.note);
      }
      if (action === "cod") {
        return deliverymanService.collectCod(id, extra!.amount, extra?.proof);
      }
      if (action === "return") {
        return deliverymanService.returnParcel(id, extra!.reason, extra?.note);
      }
      if (action === "proof") {
        return deliverymanService.uploadProof(id, {
          photo_url: extra?.photo_url ?? "",
          signature: extra?.signature ?? "",
          otp_verified: extra?.otp === "1",
          note: extra?.note ?? "",
        });
      }
    },
    onSuccess: async () => {
      setCodTarget(null);
      setCodAmount("");
      await qc.invalidateQueries({ queryKey: ["deliveryman", "parcels"] });
    },
  });

  const parcels = parcelsQuery.data ?? [];
  const selected = parcels.find((p) => p.id === selectedId);

  return (
    <PageShell title="Assigned Parcels" description="Manage delivery status for your assigned parcels.">
      <DataTable
        columns={["Tracking", "Receiver", "Status", "Assignment", ""]}
        colSpan={5}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No parcels assigned yet."
      >
        {parcels.map((p) => (
          <tr key={p.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{p.tracking_number}</Td>
            <Td>{p.recipient_name}</Td>
            <Td>
              <Badge tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</Badge>
            </Td>
            <Td>{p.assignment_status ?? "—"}</Td>
            <Td>
              <RowActions>
                <IconButton title="Manage" onClick={() => setSelectedId(p.id)}>
                  Manage
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.tracking_number ?? "Parcel"}
        description={selected ? `${selected.recipient_name} · ${selected.recipient_address}` : undefined}
        size="lg"
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => actionMutation.mutate({ id: selected.id, action: "accept" })}
              >
                Accept
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({
                    id: selected.id,
                    action: "reject",
                    extra: { reason: "Unavailable" },
                  })
                }
              >
                Reject
              </Button>
            </div>

            <SelectField
              label="Update delivery status"
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                actionMutation.mutate({
                  id: selected.id,
                  action: "status",
                  extra: { status: e.target.value },
                });
                e.target.value = "";
              }}
            >
              <option value="">Select…</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectField>

            <div className="grid gap-2 sm:grid-cols-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setCodTarget(selected.id);
                  setCodAmount(selected.cod_amount);
                }}
              >
                Collect COD
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({
                    id: selected.id,
                    action: "return",
                    extra: { reason: "CUSTOMER_UNAVAILABLE", note: "" },
                  })
                }
              >
                Return to branch
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({
                    id: selected.id,
                    action: "proof",
                    extra: {
                      photo_url: "uploaded://photo",
                      signature: "signed",
                      otp: "1",
                      note: "Delivered with proof",
                    },
                  })
                }
              >
                Upload proof
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={codTarget != null}
        onClose={() => {
          setCodTarget(null);
          setCodAmount("");
        }}
        title="Collect COD"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCodTarget(null);
                setCodAmount("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!codAmount || actionMutation.isPending}
              onClick={() => {
                if (codTarget != null) {
                  actionMutation.mutate({
                    id: codTarget,
                    action: "cod",
                    extra: { amount: codAmount, proof: "Cash collected" },
                  });
                }
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <TextField
          label="COD amount received"
          value={codAmount}
          onChange={(e) => setCodAmount(e.target.value)}
        />
      </Modal>
    </PageShell>
  );
}
