"use client";

import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/ui/primitives";
import { customerService } from "@/services/customer";

export default function CustomerNotificationsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["customer", "notifications"],
    queryFn: () => customerService.notifications(),
  });

  return (
    <PageShell title="Notifications">
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded border border-[var(--border)] bg-[var(--surface)]">
          {data?.map((n) => (
            <li key={n.id} className="px-5 py-4">
              <p className="font-medium">{n.title}</p>
              <p className="text-sm text-[var(--muted)]">{n.body}</p>
            </li>
          ))}
          {!data?.length ? (
            <li className="px-5 py-6 text-sm text-[var(--muted)]">No notifications yet.</li>
          ) : null}
        </ul>
      )}
    </PageShell>
  );
}
