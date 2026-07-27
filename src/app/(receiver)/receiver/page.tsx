"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { receiverService } from "@/services/receiver";

export default function ReceiverDashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["receiver", "dashboard"],
    queryFn: () => receiverService.dashboard(),
  });

  return (
    <PageShell title="Receiver Dashboard">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load dashboard.</p>
      ) : (
        <Stagger className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <StaggerItem>
            <StatCard label="Incoming" value={data.incoming} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Out for delivery" value={data.out_for_delivery} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Delivered" value={data.delivered} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Returned" value={data.returned} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Failed" value={data.failed} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Pending COD" value={data.pending_cod} />
          </StaggerItem>
        </Stagger>
      )}
    </PageShell>
  );
}
