"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Truck } from "lucide-react";

import { Badge } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/primitives";
import { demoTrackingNumbers } from "@/lib/demo-accounts";
import { publicService } from "@/services/public";

function statusTone(status: string) {
  if (status === "DELIVERED") return "success" as const;
  if (status === "FAILED" || status === "RETURNED") return "danger" as const;
  if (status === "OUT_FOR_DELIVERY") return "accent" as const;
  return "neutral" as const;
}

export function ParcelTracker() {
  const [tracking, setTracking] = useState<string>(demoTrackingNumbers[0]);
  const track = useMutation({
    mutationFn: (code: string) => publicService.track(code.trim()),
  });

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="block min-w-0 flex-1 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
            Tracking number
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="e.g. CVBD260727DEMO01"
              className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] pr-3 pl-10 text-sm outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
            />
          </div>
        </label>
        <Button
          type="button"
          size="lg"
          disabled={track.isPending || !tracking.trim()}
          onClick={() => track.mutate(tracking)}
        >
          {track.isPending ? "Tracking…" : "Track parcel"}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {demoTrackingNumbers.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              setTracking(n);
              track.mutate(n);
            }}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[11px] font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Try {n}
          </button>
        ))}
      </div>

      {track.isError ? (
        <p className="mt-4 text-sm text-[var(--danger)]">
          Parcel not found. Try a demo tracking number above.
        </p>
      ) : null}

      {track.data ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.1fr]">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-semibold tracking-tight">
                  {track.data.tracking_number}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">{track.data.recipient_name}</p>
              </div>
              <Badge tone={statusTone(track.data.status)}>
                {track.data.status.replaceAll("_", " ")}
              </Badge>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Area</dt>
                <dd>{track.data.recipient_area || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Hub</dt>
                <dd>{track.data.branch_name || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">COD</dt>
                <dd>৳{track.data.cod_amount}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--muted)]">Delivery charge</dt>
                <dd>৳{track.data.delivery_charge}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
              {track.data.recipient_address}
            </p>
          </div>

          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Truck className="h-4 w-4 text-[var(--accent)]" />
              Journey timeline
            </p>
            <ol className="relative space-y-0 border-l border-[var(--border)] pl-4">
              {track.data.events.map((event, idx) => (
                <li key={`${event.status}-${idx}`} className="relative pb-4 last:pb-0">
                  <span className="absolute top-1 -left-[1.35rem] h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--accent-soft)]" />
                  <p className="text-sm font-medium">{event.status.replaceAll("_", " ")}</p>
                  <p className="text-xs text-[var(--muted)]">{event.note || "Status update"}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {new Date(event.created_at).toLocaleString("en-BD")}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  );
}
