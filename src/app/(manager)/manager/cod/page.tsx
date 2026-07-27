"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";

export default function ManagerCODPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["manager", "cod"],
    queryFn: () => managerService.cod(),
  });

  return (
    <PageShell title="COD Management">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load COD data.</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="text-sm text-[var(--muted)]">Collected COD</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">
                {data.collected_total}
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Approve payment / request settlement can be extended on top of this ledger.
              </p>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="text-sm text-[var(--muted)]">Pending COD</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">
                {data.pending_total}
              </p>
            </div>
          </div>

          <section className="rounded border border-[var(--border)] bg-[var(--surface)] p-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl">Collected</h2>
            <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
              {data.collected.map((parcel) => (
                <li key={parcel.id} className="flex justify-between py-2">
                  <span>{parcel.tracking_number}</span>
                  <span>{parcel.cod_amount}</span>
                </li>
              ))}
              {!data.collected.length ? (
                <li className="py-2 text-[var(--muted)]">No collected COD yet.</li>
              ) : null}
            </ul>
          </section>
        </div>
      )}
    </PageShell>
  );
}
