"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { customerService } from "@/services/customer";

export default function CustomerDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["customer", "dashboard"],
    queryFn: () => customerService.dashboard(),
  });

  return (
    <PageShell title="Merchant Dashboard">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load dashboard.</p>
      ) : (
        <div className="space-y-4">
          <Stagger className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <StaggerItem>
              <StatCard label="Active parcels" value={data.active_parcels} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Delivered" value={data.delivered_parcels} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Returned" value={data.returned_parcels} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Pending" value={data.pending_parcels} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="COD balance" value={data.cod_balance} />
            </StaggerItem>
          </Stagger>

          <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Monthly delivery summary
            </h2>
            <ul className="mt-2 divide-y divide-[var(--border)] text-sm">
              {data.monthly_summary.map((row) => (
                <li key={row.month ?? "unknown"} className="flex justify-between py-2">
                  <span>{row.month ?? "—"}</span>
                  <span>{row.parcels} parcels</span>
                </li>
              ))}
              {!data.monthly_summary.length ? (
                <li className="py-2 text-[var(--muted)]">No history yet.</li>
              ) : null}
            </ul>
          </div>
        </div>
      )}
    </PageShell>
  );
}
