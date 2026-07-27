"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Badge, DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, PageShell } from "@/components/ui/primitives";
import { receiverService } from "@/services/receiver";

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  PENDING: "neutral",
  ASSIGNED: "accent",
  IN_TRANSIT: "accent",
  OUT_FOR_DELIVERY: "accent",
  DELIVERED: "success",
  FAILED: "danger",
  RETURNED: "warning",
  CANCELLED: "danger",
};

export default function ReceiverParcelsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [detailId, setDetailId] = useState<number | null>(null);

  const parcelsQuery = useQuery({
    queryKey: ["receiver", "parcels", search],
    queryFn: () => receiverService.listParcels({ search: search || undefined }),
  });

  const detailQuery = useQuery({
    queryKey: ["receiver", "parcel", detailId],
    queryFn: () => receiverService.getParcel(detailId!),
    enabled: detailId != null,
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      extra,
    }: {
      id: number;
      action: "confirm" | "refuse" | "feedback";
      extra?: Record<string, string>;
    }) => {
      if (action === "confirm") return receiverService.confirm(id, extra?.otp, extra?.note);
      if (action === "refuse") {
        return receiverService.refuse(id, extra?.reason ?? "OTHER", extra?.note);
      }
      return receiverService.feedback(id, Number(extra?.rating ?? 5), extra?.comment);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["receiver", "parcels"] });
      await qc.invalidateQueries({ queryKey: ["receiver", "parcel"] });
      await qc.invalidateQueries({ queryKey: ["receiver", "dashboard"] });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  return (
    <PageShell title="My Parcels" description="Track and confirm delivery of parcels sent to you.">
      <Toolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search parcels…" />

      <DataTable
        columns={["Tracking", "Address", "Status", "COD", ""]}
        colSpan={5}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No parcels linked to your phone yet. Use Track Parcel with a tracking number."
      >
        {parcels.map((p) => (
          <tr key={p.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{p.tracking_number}</Td>
            <Td>{p.recipient_address}</Td>
            <Td>
              <Badge tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</Badge>
            </Td>
            <Td>{p.cod_amount}</Td>
            <Td>
              <RowActions>
                <IconButton title="View" onClick={() => setDetailId(p.id)}>
                  View
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={detailId != null}
        onClose={() => setDetailId(null)}
        title={detailQuery.data?.tracking_number ?? "Parcel"}
        description={
          detailQuery.data
            ? `${detailQuery.data.recipient_name} · ${detailQuery.data.recipient_address}`
            : undefined
        }
        size="lg"
      >
        {!detailQuery.data ? (
          <p className="text-sm text-[var(--muted)]">Loading…</p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm">
              Status: <strong>{detailQuery.data.status}</strong>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() =>
                  actionMutation.mutate({ id: detailQuery.data.id, action: "confirm" })
                }
              >
                Confirm delivery
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({
                    id: detailQuery.data.id,
                    action: "refuse",
                    extra: { reason: "NOT_ORDERED" },
                  })
                }
              >
                Refuse
              </Button>
              {detailQuery.data.status === "DELIVERED" ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    actionMutation.mutate({
                      id: detailQuery.data.id,
                      action: "feedback",
                      extra: { rating: "5", comment: "Good delivery" },
                    })
                  }
                >
                  Leave feedback
                </Button>
              ) : null}
            </div>
            <div>
              <h3 className="mb-2 font-medium">Timeline</h3>
              <ul className="space-y-2 text-sm">
                {detailQuery.data.events?.map((e) => (
                  <li key={e.id} className="border-l-2 border-[var(--accent)] pl-3">
                    <p className="font-medium">{e.status}</p>
                    <p className="text-[var(--muted)]">{e.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </PageShell>
  );
}
