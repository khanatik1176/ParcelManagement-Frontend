"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { managerService } from "@/services/manager";

export default function ManagerDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["manager", "dashboard"],
    queryFn: () => managerService.dashboard(),
  });

  return (
    <PageShell title="Branch Dashboard">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">
          Unable to load dashboard. Ensure this manager is assigned to a branch.
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted)]">
            Branch:{" "}
            <span className="font-medium text-[var(--foreground)]">{data.branch.name}</span> (
            {data.branch.code})
          </p>

          <Stagger className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <StaggerItem>
              <StatCard label="Today's parcels" value={data.parcels.today} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Pending pickup" value={data.parcels.pending_pickup} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Pending delivery" value={data.parcels.pending_delivery} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Delivered" value={data.parcels.delivered} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Returned" value={data.parcels.returned} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Failed" value={data.parcels.failed} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Today's income" value={data.today_income} />
            </StaggerItem>
          </Stagger>

          <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Deliverymen performance
            </h2>
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {data.deliverymen_performance.length === 0 ? (
                <li className="py-2 text-sm text-[var(--muted)]">No deliverymen in this branch.</li>
              ) : (
                data.deliverymen_performance.map((row) => (
                  <li key={row.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-medium">{row.username}</span>
                    <span className="text-[var(--muted)]">
                      {row.delivered}/{row.assigned} delivered · {row.failed} failed
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </PageShell>
  );
}
