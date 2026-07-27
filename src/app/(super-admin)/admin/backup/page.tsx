"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Badge, DataTable, Td } from "@/components/ui/DataTable";
import { Button, PageShell } from "@/components/ui/primitives";
import { backupService } from "@/services/platform";

function formatBytes(size: number) {
  if (!size) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  SUCCESS: "success",
  COMPLETED: "success",
  FAILED: "danger",
  RUNNING: "accent",
  PENDING: "warning",
};

export default function BackupPage() {
  const qc = useQueryClient();
  const listQuery = useQuery({
    queryKey: ["platform", "backups"],
    queryFn: () => backupService.list(),
  });

  const runMutation = useMutation({
    mutationFn: () => backupService.run(),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["platform", "backups"] });
    },
  });

  const jobs = listQuery.data ?? [];

  return (
    <PageShell
      title="Backup"
      description="Snapshot the database and review backup history."
      actions={
        <Button type="button" onClick={() => runMutation.mutate()} disabled={runMutation.isPending}>
          {runMutation.isPending ? "Running…" : "Run backup now"}
        </Button>
      }
    >
      <p className="mb-3 text-sm text-[var(--muted)]">
        Creates a snapshot of the database under the server <code>backups/</code> folder.
      </p>

      {runMutation.isSuccess ? (
        <p className="mb-3 text-sm text-[var(--success)]">
          Backup finished: {runMutation.data.status}
          {runMutation.data.file_path ? ` → ${runMutation.data.file_path}` : ""}
        </p>
      ) : null}
      {runMutation.isError ? (
        <p className="mb-3 text-sm text-[var(--danger)]">Backup failed. Try again.</p>
      ) : null}

      <DataTable
        columns={["Created", "Status", "Trigger", "File", "Size", "By", "Message"]}
        colSpan={7}
        loading={listQuery.isLoading}
        isEmpty={!jobs.length}
        empty="No backups yet. Run your first snapshot above."
      >
        {jobs.map((job) => (
          <tr key={job.id} className="align-top transition hover:bg-[var(--surface-muted)]/60">
            <Td className="whitespace-nowrap text-[var(--muted)]">
              {new Date(job.created_at).toLocaleString()}
            </Td>
            <Td>
              <Badge tone={STATUS_TONE[job.status] ?? "neutral"}>{job.status}</Badge>
            </Td>
            <Td>{job.trigger}</Td>
            <Td>{job.file_path || "—"}</Td>
            <Td>{formatBytes(job.file_size)}</Td>
            <Td>{job.created_by_name ?? "—"}</Td>
            <Td className="text-[var(--muted)]">{job.message || "—"}</Td>
          </tr>
        ))}
      </DataTable>
    </PageShell>
  );
}
