"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTable, Td, Toolbar } from "@/components/ui/DataTable";
import { Button, PageShell, SelectField, StatCard, TextField } from "@/components/ui/primitives";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import { branchService } from "@/services/admin";
import { reportsService } from "@/services/platform";

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [branch, setBranch] = useState("");
  const [period, setPeriod] = useState("daily");

  const params = {
    from: from || undefined,
    to: to || undefined,
    branch: branch || undefined,
    period,
  };

  const reportsQuery = useQuery({
    queryKey: ["platform", "reports", params],
    queryFn: () => reportsService.get(params),
  });

  const branchesQuery = useQuery({
    queryKey: ["branches"],
    queryFn: () => branchService.list(),
  });

  const exportCsv = async () => {
    const blob = await reportsService.exportCsv(params);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const data = reportsQuery.data;

  return (
    <PageShell
      title="Reports"
      description="Delivery, revenue, and branch performance summaries."
      actions={
        <Button type="button" variant="ghost" onClick={() => void exportCsv()}>
          Export CSV
        </Button>
      }
    >
      <Toolbar
        filters={
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <TextField label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <TextField label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            <SelectField label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="">All branches</option>
              {(branchesQuery.data ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </SelectField>
            <SelectField label="Period" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </SelectField>
          </div>
        }
      />

      {reportsQuery.isLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : data ? (
        <div className="space-y-4">
          <Stagger className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <StaggerItem>
              <StatCard label="Parcels" value={data.summary.parcels} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Delivered" value={data.summary.delivered} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Failed" value={data.summary.failed} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Returned" value={data.summary.returned} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="Revenue" value={data.summary.revenue} />
            </StaggerItem>
            <StaggerItem>
              <StatCard label="COD" value={data.summary.cod} />
            </StaggerItem>
          </Stagger>

          <div className="grid gap-3 lg:grid-cols-2">
            <div>
              <h2 className="mb-2 font-[family-name:var(--font-display)] text-base font-semibold">
                Timeline
              </h2>
              <DataTable
                columns={["Period", "Parcels", "Delivered", "Revenue"]}
                colSpan={4}
                isEmpty={!data.timeline.length}
                empty="No timeline data."
              >
                {data.timeline.map((row) => (
                  <tr key={row.period ?? "x"} className="transition hover:bg-[var(--surface-muted)]/60">
                    <Td>{row.period ?? "—"}</Td>
                    <Td>{row.parcels}</Td>
                    <Td>{row.delivered}</Td>
                    <Td>{row.revenue}</Td>
                  </tr>
                ))}
              </DataTable>
            </div>

            <div>
              <h2 className="mb-2 font-[family-name:var(--font-display)] text-base font-semibold">
                By branch
              </h2>
              <DataTable
                columns={["Branch", "Parcels", "Delivered", "Revenue"]}
                colSpan={4}
                isEmpty={!data.by_branch.length}
                empty="No branch data."
              >
                {data.by_branch.map((row) => (
                  <tr
                    key={`${row.branch_id}-${row.branch_name}`}
                    className="transition hover:bg-[var(--surface-muted)]/60"
                  >
                    <Td>{row.branch_name}</Td>
                    <Td>{row.parcels}</Td>
                    <Td>{row.delivered}</Td>
                    <Td>{row.revenue}</Td>
                  </tr>
                ))}
              </DataTable>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--danger)]">Unable to load reports.</p>
      )}
    </PageShell>
  );
}
