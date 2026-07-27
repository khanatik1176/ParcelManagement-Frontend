"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanEarningsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["deliveryman", "earnings"],
    queryFn: () => deliverymanService.earnings(),
  });

  return (
    <PageShell title="Earnings">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load earnings.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(data).map(([key, value]) => (
            <div
              key={key}
              className="rounded border border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <p className="text-sm capitalize text-[var(--muted)]">{key.replace("_", " ")}</p>
              <p className="mt-2 text-2xl font-[family-name:var(--font-display)]">{value}</p>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
