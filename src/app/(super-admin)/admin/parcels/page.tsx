"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Badge, DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button, PageShell, SelectField } from "@/components/ui/primitives";
import { parcelService } from "@/services/admin";
import type { ParcelStatus } from "@/types/auth";

const STATUSES: ParcelStatus[] = [
  "PENDING",
  "ASSIGNED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
  "CANCELLED",
];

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

export default function ParcelsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const parcelsQuery = useQuery({
    queryKey: ["parcels", search, status],
    queryFn: () =>
      parcelService.list({
        search: search || undefined,
        status: status || undefined,
        include_deleted: "1",
      }),
  });

  const detailQuery = useQuery({
    queryKey: ["parcel", selectedId],
    queryFn: () => parcelService.get(selectedId!),
    enabled: selectedId != null,
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      nextStatus,
    }: {
      id: number;
      action: "cancel" | "restore" | "delete" | "force";
      nextStatus?: ParcelStatus;
    }) => {
      if (action === "cancel") return parcelService.cancel(id);
      if (action === "restore") return parcelService.restore(id);
      if (action === "delete") return parcelService.remove(id);
      if (!nextStatus) return;
      return parcelService.forceStatus(id, nextStatus, "Forced by SuperAdmin");
    },
    onSuccess: async () => {
      setDeleteTarget(null);
      await qc.invalidateQueries({ queryKey: ["parcels"] });
      await qc.invalidateQueries({ queryKey: ["parcel", selectedId] });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  return (
    <PageShell title="Parcels" description="Search, review, and manage every parcel in the system.">
      <Toolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tracking, recipient, phone…"
        filters={
          <select
            className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        }
      />

      <DataTable
        columns={["Tracking", "Recipient", "Status", "Branch", ""]}
        colSpan={5}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No parcels yet."
      >
        {parcels.map((parcel) => (
          <tr key={parcel.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <span className="font-medium">{parcel.tracking_number}</span>
              {parcel.is_deleted ? (
                <span className="ml-2 text-xs text-[var(--danger)]">deleted</span>
              ) : null}
            </Td>
            <Td>{parcel.recipient_name}</Td>
            <Td>
              <Badge tone={STATUS_TONE[parcel.status] ?? "neutral"}>{parcel.status}</Badge>
            </Td>
            <Td>{parcel.branch_name || "—"}</Td>
            <Td>
              <RowActions>
                <IconButton title="View" onClick={() => setSelectedId(parcel.id)}>
                  View
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={selectedId != null}
        onClose={() => setSelectedId(null)}
        title={detailQuery.data?.tracking_number ?? "Parcel"}
        description={
          detailQuery.data
            ? `${detailQuery.data.recipient_name} · ${detailQuery.data.recipient_phone || "No phone"}`
            : undefined
        }
        size="lg"
      >
        {detailQuery.isLoading ? (
          <p className="text-sm text-[var(--muted)]">Loading parcel…</p>
        ) : detailQuery.data ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-2">
              <SelectField
                label="Force status"
                defaultValue=""
                onChange={(e) => {
                  const nextStatus = e.target.value as ParcelStatus;
                  if (!nextStatus) return;
                  actionMutation.mutate({
                    id: detailQuery.data.id,
                    action: "force",
                    nextStatus,
                  });
                  e.target.value = "";
                }}
                className="sm:w-56"
              >
                <option value="">Select status…</option>
                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </SelectField>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({ id: detailQuery.data.id, action: "cancel" })
                }
              >
                Cancel parcel
              </Button>
              {detailQuery.data.is_deleted ? (
                <Button
                  type="button"
                  onClick={() =>
                    actionMutation.mutate({ id: detailQuery.data.id, action: "restore" })
                  }
                >
                  Restore
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => setDeleteTarget(detailQuery.data.id)}
                >
                  Delete
                </Button>
              )}
            </div>

            <div>
              <h3 className="mb-2 font-medium">Timeline</h3>
              <ul className="space-y-3">
                {detailQuery.data.events?.map((event) => (
                  <li key={event.id} className="border-l-2 border-[var(--accent)] pl-3 text-sm">
                    <p className="font-medium">{event.status}</p>
                    <p className="text-[var(--muted)]">{event.note || "—"}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {new Date(event.created_at).toLocaleString()} ·{" "}
                      {event.created_by_name || "system"}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--danger)]">Parcel not found.</p>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        title="Delete parcel?"
        description="Soft-delete this parcel? It can be restored later."
        confirmLabel="Delete"
        danger
        loading={actionMutation.isPending}
        onConfirm={() => {
          if (deleteTarget != null) {
            actionMutation.mutate({ id: deleteTarget, action: "delete" });
          }
        }}
      />
    </PageShell>
  );
}
