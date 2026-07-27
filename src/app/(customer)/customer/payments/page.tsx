"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell, StatCard } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { customerService } from "@/services/customer";

export default function CustomerPaymentsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["customer", "payments"],
    queryFn: () => customerService.payments(),
  });

  return (
    <PageShell title="Payments">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : isError || !data ? (
        <p className="text-sm text-[var(--danger)]">Unable to load payments.</p>
      ) : (
        <div className="space-y-4">
          <Stagger className="grid gap-2 sm:grid-cols-3">
            <StaggerItem>
              <StatCard label="COD payments" value={String(data.cod_payments)} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Delivery charges" value={String(data.delivery_charges)} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Wallet balance" value={String(data.wallet_balance)} />
            </StaggerItem>
          </Stagger>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="overflow-hidden rounded border border-[var(--border)] bg-[var(--surface)]">
              <h2 className="border-b border-[var(--border)] px-3 py-2 font-[family-name:var(--font-display)] text-base font-semibold">
                Settlements
              </h2>
              <ul className="divide-y divide-[var(--border)] text-sm">
                {(data.settlements ?? []).map((s, idx) => (
                  <li key={s.id ?? s.tracking_number ?? idx} className="flex justify-between px-3 py-2">
                    <span>
                      {s.reference || s.tracking_number || `Settlement #${s.id}`}
                    </span>
                    <span className="text-[var(--muted)]">
                      {s.amount || s.cod_amount} · {s.status}
                    </span>
                  </li>
                ))}
                {!data.settlements?.length ? (
                  <li className="px-3 py-3 text-[var(--muted)]">No settlements yet.</li>
                ) : null}
              </ul>
            </div>

            <div className="overflow-hidden rounded border border-[var(--border)] bg-[var(--surface)]">
              <h2 className="border-b border-[var(--border)] px-3 py-2 font-[family-name:var(--font-display)] text-base font-semibold">
                Delivered COD parcels
              </h2>
              <ul className="divide-y divide-[var(--border)] text-sm">
                {(data.cod_parcels ?? []).map((p) => (
                  <li key={p.tracking_number} className="flex justify-between px-3 py-2">
                    <span>{p.tracking_number}</span>
                    <span className="text-[var(--muted)]">
                      {p.cod_amount} · {p.status}
                    </span>
                  </li>
                ))}
                {!data.cod_parcels?.length ? (
                  <li className="px-3 py-3 text-[var(--muted)]">No COD parcels yet.</li>
                ) : null}
              </ul>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
