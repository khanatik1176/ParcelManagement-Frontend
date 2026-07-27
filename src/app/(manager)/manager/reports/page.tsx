"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";

export default function ManagerReportsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["manager", "reports"],
    queryFn: () => managerService.reports(),
  });

  return (
    <PageShell title="Branch Reports">
      <p className="mb-4 text-sm text-[var(--muted)]">
        Branch-only delivery, revenue, deliveryman, and customer reports.
      </p>
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load reports.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl">Delivery report</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(data.delivery_report as Array<{ status: string; count: number }> | undefined)?.map(
                (row) => (
                  <li key={row.status} className="flex justify-between">
                    <span>{row.status}</span>
                    <span>{row.count}</span>
                  </li>
                ),
              )}
            </ul>
          </section>
          <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl">Revenue report</h2>
            <p className="mt-3 text-3xl font-[family-name:var(--font-display)]">
              {(data.revenue_report as { total_revenue?: string } | undefined)?.total_revenue ??
                "0"}
            </p>
          </section>
          <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl">Deliveryman report</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(
                data.deliveryman_report as
                  | Array<{
                      deliveryman__username: string;
                      total: number;
                      delivered: number;
                    }>
                  | undefined
              )?.map((row) => (
                <li key={row.deliveryman__username} className="flex justify-between">
                  <span>{row.deliveryman__username}</span>
                  <span>
                    {row.delivered}/{row.total}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl">Customer report</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(
                data.customer_report as
                  | Array<{ customer__username: string; parcels: number }>
                  | undefined
              )?.map((row) => (
                <li key={row.customer__username} className="flex justify-between">
                  <span>{row.customer__username}</span>
                  <span>{row.parcels}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </PageShell>
  );
}
