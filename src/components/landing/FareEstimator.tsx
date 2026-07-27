"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Calculator, MapPin, Package, RotateCcw, Weight } from "lucide-react";

import { Button } from "@/components/ui/primitives";
import { bdAreas } from "@/lib/demo-accounts";
import { publicService } from "@/services/public";

const defaults = {
  weight: "1",
  distance: "8",
  area: "Gulshan",
  cod: "500",
  express: false,
} as const;

export function FareEstimator() {
  const [weight, setWeight] = useState(defaults.weight);
  const [distance, setDistance] = useState(defaults.distance);
  const [area, setArea] = useState(defaults.area);
  const [cod, setCod] = useState(defaults.cod);
  const [express, setExpress] = useState(defaults.express);

  const quote = useMutation({
    mutationFn: () =>
      publicService.quote({
        weight_kg: Number(weight) || 0,
        distance_km: Number(distance) || 0,
        area,
        cod_amount: Number(cod) || 0,
        express,
      }),
  });

  function reset() {
    setWeight(defaults.weight);
    setDistance(defaults.distance);
    setArea(defaults.area);
    setCod(defaults.cod);
    setExpress(defaults.express);
    quote.reset();
  }

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--foreground)] shadow-[var(--shadow-lg)] backdrop-blur-xl dark:border-white/15 dark:bg-[rgba(20,16,18,0.92)]">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <Calculator className="h-4 w-4" />
        </span>
        <div>
          <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--foreground)]">
            Fare estimate
          </p>
          <p className="text-xs text-[var(--muted)]">Approximate BDT charge across Bangladesh</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            <Weight className="h-3 w-3" /> Weight (kg)
          </span>
          <input
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            type="number"
            min="0"
            step="0.1"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            <MapPin className="h-3 w-3" /> Distance (km)
          </span>
          <input
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            type="number"
            min="0"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            Delivery area
          </span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
          >
            {bdAreas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            COD amount (BDT)
          </span>
          <input
            value={cod}
            onChange={(e) => setCod(e.target.value)}
            type="number"
            min="0"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
          />
        </label>
      </div>

      <label className="mt-3 flex items-center gap-2 text-sm text-[var(--foreground)]">
        <input
          type="checkbox"
          checked={express}
          onChange={(e) => setExpress(e.target.checked)}
          className="accent-[var(--accent)]"
        />
        Express delivery
      </label>

      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          className="flex-1"
          size="lg"
          disabled={quote.isPending}
          onClick={() => quote.mutate()}
        >
          {quote.isPending ? "Calculating…" : "Estimate fare"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="shrink-0 gap-1.5"
          disabled={quote.isPending}
          onClick={reset}
          aria-label="Reset fare estimate"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>

      {quote.isError ? (
        <p className="mt-3 text-sm text-[var(--danger)]">Unable to estimate. Is the API running?</p>
      ) : null}

      {quote.data ? (
        <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--accent)]/20 bg-[var(--accent-soft)] p-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                Approx. delivery charge
              </p>
              <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--foreground)]">
                ৳{Number(quote.data.delivery_charge).toFixed(0)}
              </p>
            </div>
            <Package className="h-8 w-8 text-[var(--accent)] opacity-70" />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">
            COD fee ৳{Number(quote.data.cod_fee).toFixed(0)} · Est. total ৳
            {Number(quote.data.total).toFixed(0)} BDT
          </p>
        </div>
      ) : null}
    </div>
  );
}
