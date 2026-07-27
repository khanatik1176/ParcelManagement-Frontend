"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["deliveryman", "dashboard"],
    queryFn: () => deliverymanService.dashboard(),
  });

  return (
    <PageShell title="Rider Dashboard">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load dashboard.</p>
      ) : (
        <Stagger className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <StaggerItem>
            <StatCard label="Assigned parcels" value={data.assigned_parcels} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Delivered today" value={data.delivered_today} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Pending" value={data.pending} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Failed" value={data.failed} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Earnings (total)" value={data.earnings_total} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="COD collected today" value={data.cod_collected_today} />
          </StaggerItem>
        </Stagger>
      )}
    </PageShell>
  );
}
