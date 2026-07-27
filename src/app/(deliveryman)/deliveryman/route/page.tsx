"use client";

import { useQuery } from "@tanstack/react-query";

import { Button, PageShell } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanRoutePage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["deliveryman", "route"],
    queryFn: () => deliverymanService.route(),
  });

  return (
    <PageShell title="Route">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load route.</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="text-sm text-[var(--muted)]">Estimated distance</p>
              <p className="mt-2 text-2xl">{data.estimated_distance_km} km</p>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="text-sm text-[var(--muted)]">Estimated time</p>
              <p className="mt-2 text-2xl">{data.estimated_time_minutes} min</p>
            </div>
          </div>
          <Button type="button" onClick={() => window.open(data.maps_url, "_blank")}>
            Open in Google Maps
          </Button>
          <ul className="divide-y divide-[var(--border)] rounded border border-[var(--border)] bg-[var(--surface)]">
            {data.stops.map((stop) => (
              <li key={stop.tracking_number} className="px-5 py-4 text-sm">
                <p className="font-medium">{stop.tracking_number}</p>
                <p>{stop.recipient_name}</p>
                <p className="text-[var(--muted)]">{stop.address}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PageShell>
  );
}
