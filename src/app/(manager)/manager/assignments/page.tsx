"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { DataTable, Td, Toolbar } from "@/components/ui/DataTable";
import { Button, PageShell } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";

export default function ManagerAssignmentsPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<number[]>([]);
  const [deliverymanId, setDeliverymanId] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const parcelsQuery = useQuery({
    queryKey: ["manager", "parcels", "assign"],
    queryFn: () => managerService.listParcels({ status: "PENDING" }),
  });

  const deliverymenQuery = useQuery({
    queryKey: ["manager", "deliverymen"],
    queryFn: () => managerService.deliverymen(),
  });

  const bulkMutation = useMutation({
    mutationFn: () => managerService.bulkAssign(selected, Number(deliverymanId)),
    onSuccess: async (res) => {
      setMessage(`Bulk assigned ${res.data?.updated ?? 0} parcels.`);
      setSelected([]);
      await qc.invalidateQueries({ queryKey: ["manager", "parcels"] });
    },
  });

  const autoMutation = useMutation({
    mutationFn: () => managerService.autoAssign(),
    onSuccess: async (res) => {
      setMessage(`Auto-assigned ${res.data?.updated ?? 0} parcels.`);
      await qc.invalidateQueries({ queryKey: ["manager", "parcels"] });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  return (
    <PageShell
      title="Delivery Assignment"
      description="Bulk assign or auto-assign pending parcels to riders."
      actions={
        <Button type="button" variant="ghost" onClick={() => autoMutation.mutate()}>
          Auto assignment
        </Button>
      }
    >
      <Toolbar
        filters={
          <>
            <select
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]"
              value={deliverymanId}
              onChange={(e) => setDeliverymanId(e.target.value)}
            >
              <option value="">Select deliveryman…</option>
              {deliverymenQuery.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.username}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              disabled={!selected.length || !deliverymanId}
              onClick={() => bulkMutation.mutate()}
            >
              Bulk assign ({selected.length})
            </Button>
          </>
        }
      />
      {message ? <p className="mb-3 text-sm text-[var(--accent)]">{message}</p> : null}

      <DataTable
        columns={["Select", "Tracking", "Recipient", "Status"]}
        colSpan={4}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No pending parcels to assign."
      >
        {parcels.map((parcel) => (
          <tr key={parcel.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <input
                type="checkbox"
                checked={selected.includes(parcel.id)}
                onChange={(e) => {
                  setSelected((prev) =>
                    e.target.checked
                      ? [...prev, parcel.id]
                      : prev.filter((id) => id !== parcel.id),
                  );
                }}
              />
            </Td>
            <Td className="font-medium">{parcel.tracking_number}</Td>
            <Td>{parcel.recipient_name}</Td>
            <Td>{parcel.status}</Td>
          </tr>
        ))}
      </DataTable>
    </PageShell>
  );
}
