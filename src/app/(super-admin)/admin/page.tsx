"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, Panel, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { dashboardService } from "@/services/admin";

export default function SuperAdminDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard", "superadmin"],
    queryFn: () => dashboardService.superAdmin(),
  });

  return (
    <PageShell
      title="Dashboard"
      description="Live network pulse — parcels, revenue, and branch performance."
    >
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading statistics…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load dashboard.</p>
      ) : (
        <div className="space-y-4">
          <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StaggerItem>
              <StatCard label="Total parcels" value={data.parcels.total} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Today's parcels" value={data.parcels.today} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Pending deliveries" value={data.parcels.pending_deliveries} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Delivered" value={data.parcels.delivered} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Failed deliveries" value={data.parcels.failed} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Total revenue" value={data.finance.total_revenue} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="COD collection" value={data.finance.cod_collection} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Active branches" value={data.branches.active} />
            </StaggerItem>
          </Stagger>

          <Stagger className="grid gap-3 lg:grid-cols-3">
            <StaggerItem>
              <StatCard label="Managers" value={data.users.managers} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Deliverymen" value={data.users.deliverymen} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Customers" value={data.users.customers} />
            </StaggerItem>
          </Stagger>

          <div className="grid gap-2 lg:grid-cols-2">
            <Panel className="p-3">
              <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
                Branch performance
              </h2>
              <ul className="mt-2 divide-y divide-[var(--border)]">
                {data.branch_performance.length === 0 ? (
                  <li className="py-2 text-sm text-[var(--muted)]">No parcel data yet.</li>
                ) : (
                  data.branch_performance.map((row) => (
                    <li
                      key={`${row.branch_id}-${row.branch_name}`}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span>{row.branch_name}</span>
                      <span className="text-[var(--muted)]">
                        {row.delivered}/{row.total} delivered
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </Panel>

            <Panel className="p-3">
              <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
                Monthly revenue
              </h2>
              <ul className="mt-2 divide-y divide-[var(--border)]">
                {data.monthly_reports.length === 0 ? (
                  <li className="py-2 text-sm text-[var(--muted)]">No monthly data yet.</li>
                ) : (
                  data.monthly_reports.map((row) => (
                    <li
                      key={row.month ?? "unknown"}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span>{row.month ?? "—"}</span>
                      <span className="text-[var(--muted)]">
                        {row.parcels} parcels · {row.revenue}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </Panel>
          </div>
        </div>
      )}
    </PageShell>
  );
}
