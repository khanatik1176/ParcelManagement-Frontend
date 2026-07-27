"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTable, Td, Toolbar } from "@/components/ui/DataTable";
import { PageShell } from "@/components/ui/primitives";
import { auditService } from "@/services/platform";

export default function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");

  const logsQuery = useQuery({
    queryKey: ["platform", "audit-logs", search, action],
    queryFn: () =>
      auditService.list({
        search: search || undefined,
        action: action || undefined,
      }),
  });

  const logs = logsQuery.data ?? [];

  return (
    <PageShell title="Audit Logs" description="Track administrative actions across the platform.">
      <Toolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="User, summary, entity…"
        filters={
          <input
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="Action (LOGIN, SETTINGS_UPDATE…)"
            className="h-9 w-64 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]"
          />
        }
      />

      <DataTable
        columns={["When", "Actor", "Action", "Summary", "Entity", "IP"]}
        colSpan={6}
        loading={logsQuery.isLoading}
        isEmpty={!logs.length}
        empty="No audit events yet."
      >
        {logs.map((log) => (
          <tr key={log.id} className="align-top transition hover:bg-[var(--surface-muted)]/60">
            <Td className="whitespace-nowrap text-[var(--muted)]">
              {new Date(log.created_at).toLocaleString()}
            </Td>
            <Td>{log.actor_name ?? "—"}</Td>
            <Td className="font-medium">{log.action}</Td>
            <Td>{log.summary}</Td>
            <Td className="text-[var(--muted)]">
              {log.entity_type}
              {log.entity_id ? ` #${log.entity_id}` : ""}
            </Td>
            <Td className="text-[var(--muted)]">{log.ip_address ?? "—"}</Td>
          </tr>
        ))}
      </DataTable>
    </PageShell>
  );
}
