"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanCODPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["deliveryman", "cod"],
    queryFn: () => deliverymanService.codSummary(),
  });

  return (
    <PageShell title="COD Collection">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load COD summary.</p>
      ) : (
        <div className="space-y-6">
          <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-sm text-[var(--muted)]">Total collected</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-4xl">
              {data.total_collected}
            </p>
          </div>
          <ul className="divide-y divide-[var(--border)] rounded border border-[var(--border)] bg-[var(--surface)] text-sm">
            {(data.records as Array<{ tracking_number?: string; amount_received?: string }>).map(
              (r, i) => (
                <li key={i} className="flex justify-between px-5 py-3">
                  <span>{r.tracking_number ?? "—"}</span>
                  <span>{r.amount_received ?? "—"}</span>
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </PageShell>
  );
}
