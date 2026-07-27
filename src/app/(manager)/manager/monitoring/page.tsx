"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";
import type { Parcel } from "@/types/auth";

function ParcelList({ title, items }: { title: string; items: Parcel[] }) {
  return (
    <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
      <h2 className="font-[family-name:var(--font-display)] text-xl">{title}</h2>
      <ul className="mt-4 divide-y divide-[var(--border)]">
        {items.length === 0 ? (
          <li className="py-3 text-sm text-[var(--muted)]">None</li>
        ) : (
          items.map((parcel) => (
            <li key={parcel.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium">{parcel.tracking_number}</p>
                <p className="text-[var(--muted)]">{parcel.recipient_name}</p>
              </div>
              <span className="text-[var(--muted)]">
                {parcel.deliveryman_name || "Unassigned"} · {parcel.status}
              </span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}

export default function ManagerMonitoringPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["manager", "monitoring"],
    queryFn: () => managerService.monitoring(),
    refetchInterval: 15000,
  });

  return (
    <PageShell title="Delivery Monitoring">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load monitoring board.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <ParcelList title="Current deliveries" items={data.current_deliveries} />
          <ParcelList title="Pending deliveries" items={data.pending_deliveries} />
          <ParcelList title="Failed deliveries" items={data.failed_deliveries} />
          <ParcelList title="Return parcels" items={data.return_parcels} />
        </div>
      )}
    </PageShell>
  );
}
