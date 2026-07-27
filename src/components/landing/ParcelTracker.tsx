"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  MapPin,
  Package,
  Radio,
  RotateCcw,
  ScanLine,
  Search,
  Signal,
  Truck,
  Warehouse,
} from "lucide-react";

import { Button } from "@/components/ui/primitives";
import { demoTrackingNumbers } from "@/lib/demo-accounts";
import { publicService, type PublicTrack } from "@/services/public";

const ease = [0.22, 1, 0.36, 1] as const;

const PIPELINE = [
  { key: "PENDING", label: "Booked", icon: Package },
  { key: "PICKED", label: "Picked", icon: ScanLine },
  { key: "RECEIVED_AT_HUB", label: "At hub", icon: Warehouse },
  { key: "IN_TRANSIT", label: "Transit", icon: Signal },
  { key: "OUT_FOR_DELIVERY", label: "On route", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: MapPin },
] as const;

function pipelineIndex(status: string) {
  if (status === "ASSIGNED") return 3;
  if (status === "FAILED" || status === "RETURNED" || status === "CANCELLED") return -1;
  const idx = PIPELINE.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function statusColor(status: string) {
  if (status === "DELIVERED") return "text-[var(--success)]";
  if (status === "FAILED" || status === "RETURNED" || status === "CANCELLED")
    return "text-[var(--danger)]";
  if (status === "OUT_FOR_DELIVERY") return "text-[var(--accent)]";
  return "text-[var(--foreground)]";
}

function LivePulse() {
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
    </span>
  );
}

function ScanningField({ active }: { active: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,color-mix(in_srgb,var(--accent)_18%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--accent)_18%,transparent)_1px,transparent_1px)] [background-size:28px_28px]" />
      <motion.div
        className="absolute inset-x-0 h-24 bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--accent)_22%,transparent),transparent)]"
        animate={active ? { top: ["-20%", "110%"] } : { top: "110%" }}
        transition={
          active
            ? { duration: 2.4, repeat: Infinity, ease: "linear" }
            : { duration: 0.4 }
        }
      />
      <motion.div
        className="absolute -left-1/4 top-1/3 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl"
        animate={{ x: [0, 40, 0], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function RouteProgress({ status }: { status: string }) {
  const active = pipelineIndex(status);
  const failed = active < 0;

  return (
    <div className="relative">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Live route map
        </p>
        <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[var(--accent)]">
          <LivePulse />
          {failed ? "Exception" : "Signal locked"}
        </span>
      </div>

      <div className="relative grid grid-cols-6 gap-1 sm:gap-2">
        <div className="absolute top-[18px] right-[8%] left-[8%] h-px bg-[var(--border)] sm:top-[22px]" />
        {!failed ? (
          <motion.div
            className="absolute top-[18px] left-[8%] h-px origin-left bg-[var(--accent)] sm:top-[22px]"
            initial={{ scaleX: 0, width: "0%" }}
            animate={{
              scaleX: 1,
              width: `${(Math.max(active, 0) / Math.max(PIPELINE.length - 1, 1)) * 84}%`,
            }}
            transition={{ duration: 0.9, ease }}
          />
        ) : null}

        {PIPELINE.map((step, idx) => {
          const Icon = step.icon;
          const done = !failed && idx <= active;
          const current = !failed && idx === active;
          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx, duration: 0.35, ease }}
              className="relative z-10 flex flex-col items-center gap-2"
            >
              <motion.span
                animate={
                  current
                    ? {
                        boxShadow: [
                          "0 0 0 0 color-mix(in srgb, var(--accent) 35%, transparent)",
                          "0 0 0 10px color-mix(in srgb, var(--accent) 0%, transparent)",
                        ],
                      }
                    : { boxShadow: "0 0 0 0 transparent" }
                }
                transition={
                  current
                    ? { duration: 1.6, repeat: Infinity, ease: "easeOut" }
                    : undefined
                }
                className={`flex h-9 w-9 items-center justify-center rounded-[10px] border sm:h-11 sm:w-11 ${
                  done
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </motion.span>
              <span
                className={`text-center text-[10px] font-semibold tracking-wide sm:text-[11px] ${
                  done ? "text-[var(--foreground)]" : "text-[var(--muted)]"
                }`}
              >
                {step.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ResultPanel({ data }: { data: PublicTrack }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 10, filter: "blur(4px)" }}
      transition={{ duration: 0.45, ease }}
      className="mt-5 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]"
    >
      <div className="relative overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-muted)]/70 p-4 backdrop-blur-sm">
        <ScanningField active={data.status !== "DELIVERED"} />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Parcel ID
              </p>
              <p className="mt-1 font-mono text-base font-semibold tracking-tight text-[var(--foreground)] sm:text-lg">
                {data.tracking_number}
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">{data.recipient_name}</p>
            </div>
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusColor(data.status)}`}
            >
              {statusLabel(data.status)}
            </motion.div>
          </div>

          <div className="mt-5">
            <RouteProgress status={data.status} />
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {[
              { label: "Area", value: data.recipient_area || "—" },
              { label: "Hub", value: data.branch_name || "—" },
              { label: "COD", value: `৳${data.cod_amount}` },
              { label: "Charge", value: `৳${data.delivery_charge}` },
            ].map((row, idx) => (
              <motion.div
                key={row.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.05, duration: 0.3, ease }}
                className="rounded-[var(--radius-sm)] border border-[var(--border)]/80 bg-[var(--surface)]/80 px-3 py-2.5"
              >
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {row.label}
                </dt>
                <dd className="mt-1 font-medium text-[var(--foreground)]">{row.value}</dd>
              </motion.div>
            ))}
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">
            {data.recipient_address}
          </p>
        </div>
      </div>

      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <Radio className="h-4 w-4 text-[var(--accent)]" />
            Signal timeline
          </p>
          <span className="text-[11px] text-[var(--muted)]">
            {data.events.length} hub scans
          </span>
        </div>

        <ol className="relative space-y-0">
          {data.events.map((event, idx) => {
            const isLatest = idx === 0;
            return (
              <motion.li
                key={`${event.status}-${event.created_at}-${idx}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * idx, duration: 0.35, ease }}
                className="relative flex gap-3 pb-5 last:pb-0"
              >
                <div className="relative flex flex-col items-center">
                  <span
                    className={`z-10 mt-1 h-3 w-3 rounded-full ${
                      isLatest
                        ? "bg-[var(--accent)] shadow-[0_0_0_4px_var(--accent-soft)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                  />
                  {idx < data.events.length - 1 ? (
                    <span className="mt-1 w-px flex-1 bg-[var(--border)]" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {statusLabel(event.status)}
                    </p>
                    {isLatest ? (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                        <LivePulse />
                        Latest
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {event.note || "Status update"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                    {new Date(event.created_at).toLocaleString("en-BD")}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </motion.div>
  );
}

const defaultTracking = "";

export function ParcelTracker() {
  const [tracking, setTracking] = useState(defaultTracking);
  const track = useMutation({
    mutationFn: (code: string) => publicService.track(code.trim()),
  });

  function reset() {
    setTracking(defaultTracking);
    track.reset();
  }

  return (
    <div className="relative overflow-hidden rounded-[calc(var(--radius)+4px)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
      <ScanningField active={track.isPending} />

      <div className="relative p-4 md:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{ rotate: track.isPending ? 360 : 0 }}
              transition={
                track.isPending
                  ? { duration: 2, repeat: Infinity, ease: "linear" }
                  : { duration: 0.3 }
              }
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]"
            >
              <ScanLine className="h-4 w-4" />
            </motion.span>
            <div>
              <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--foreground)]">
                Live parcel radar
              </p>
              <p className="text-xs text-[var(--muted)]">
                Real-time hub scans across Bangladesh
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--muted)]">
            <LivePulse />
            Network online
          </span>
        </div>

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
                onKeyDown={(e) => {
                  if (e.key === "Enter" && tracking.trim() && !track.isPending) {
                    track.mutate(tracking);
                  }
                }}
                placeholder="e.g. CVBD260727DEMO01"
                className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]/80 pr-3 pl-10 font-mono text-sm outline-none backdrop-blur focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
              />
            </div>
          </label>
          <div className="flex gap-2">
            <Button
              type="button"
              size="lg"
              disabled={track.isPending || !tracking.trim()}
              onClick={() => track.mutate(tracking)}
              className="flex-1 sm:min-w-[148px]"
            >
              {track.isPending ? (
                <span className="inline-flex items-center gap-2">
                  <motion.span
                    className="h-3.5 w-3.5 rounded-full border-2 border-[var(--accent-foreground)]/30 border-t-[var(--accent-foreground)]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                  Scanning…
                </span>
              ) : (
                "Track parcel"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="shrink-0 gap-1.5"
              disabled={track.isPending}
              onClick={reset}
              aria-label="Reset parcel tracking"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {demoTrackingNumbers.map((n, idx) => {
            const active = tracking === n;
            return (
              <motion.button
                key={n}
                type="button"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * idx, duration: 0.25 }}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setTracking(n);
                  track.mutate(n);
                }}
                className={`rounded-[var(--radius-sm)] border px-3 py-1.5 font-mono text-[11px] font-medium transition ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                }`}
              >
                {n}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {track.isError ? (
            <motion.p
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 text-sm text-[var(--danger)]"
            >
              Parcel not found. Try a demo tracking number above.
            </motion.p>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {track.data ? <ResultPanel key={track.data.tracking_number} data={track.data} /> : null}
        </AnimatePresence>

        {!track.data && !track.isError && !track.isPending ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-5 flex items-center gap-3 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-6"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--accent-soft)] text-[var(--accent)]"
            >
              <Truck className="h-5 w-5" />
            </motion.div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Awaiting scan
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Enter a tracking ID or tap a demo code to watch the live journey.
              </p>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
