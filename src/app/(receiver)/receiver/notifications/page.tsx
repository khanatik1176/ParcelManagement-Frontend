"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, PageShell } from "@/components/ui/primitives";
import { receiverService } from "@/services/receiver";

export default function ReceiverNotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["receiver", "notifications"],
    queryFn: () => receiverService.notifications(),
  });

  const markRead = useMutation({
    mutationFn: () => receiverService.markNotificationsRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["receiver", "notifications"] }),
  });

  return (
    <PageShell
      title="Notifications"
      actions={
        <Button type="button" variant="ghost" onClick={() => markRead.mutate()}>
          Mark all read
        </Button>
      }
    >
      {isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded border border-[var(--border)] bg-[var(--surface)]">
          {data?.map((n) => (
            <li key={n.id} className="px-5 py-4">
              <p className="font-medium">
                {n.title}
                {!n.is_read ? (
                  <span className="ml-2 text-xs text-[var(--accent)]">New</span>
                ) : null}
              </p>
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
