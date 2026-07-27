"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";

export function Toolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  filters,
  actions,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        {onSearchChange ? (
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              strokeWidth={2}
            />
            <input
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] py-2 pr-3 pl-9 text-sm shadow-[var(--shadow)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--ring)]"
            />
          </div>
        ) : null}
        {filters ? <div className="flex flex-wrap items-center gap-2">{filters}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function DataTable({
  columns,
  children,
  empty,
  loading,
  colSpan,
  isEmpty,
}: {
  columns: string[];
  children: ReactNode;
  empty?: string;
  loading?: boolean;
  colSpan: number;
  isEmpty?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/90">
              {columns.map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              <tr>
                <td colSpan={colSpan} className="px-4 py-14 text-center text-[var(--muted)]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
                    Loading…
                  </span>
                </td>
              </tr>
            ) : isEmpty ? (
              <tr>
                <td colSpan={colSpan} className="px-4 py-14 text-center text-[var(--muted)]">
                  {empty ?? "No records found."}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TableRow({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <tr
      className={`transition hover:bg-[var(--accent-soft)]/40 ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function Td({
  children,
  className = "",
  mono = false,
}: {
  children: ReactNode;
  className?: string;
  mono?: boolean;
}) {
  return (
    <td
      className={`px-4 py-3.5 align-middle ${mono ? "font-mono text-xs tracking-tight" : ""} ${className}`}
    >
      {children}
    </td>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "danger" | "accent" | "warning";
}) {
  const tones = {
    neutral: "bg-[var(--surface-muted)] text-[var(--muted)] ring-1 ring-[var(--border)]",
    success:
      "bg-emerald-500/12 text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-300",
    danger: "bg-[var(--danger)]/12 text-[var(--danger)] ring-1 ring-[var(--danger)]/20",
    accent: "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/20",
    warning:
      "bg-amber-500/12 text-amber-800 ring-1 ring-amber-500/20 dark:text-amber-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start rounded-[var(--radius)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-14 shadow-[var(--shadow)]">
      <div className="mb-3 h-1 w-8 rounded-full bg-[var(--accent)]" />
      <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
        {title}
      </p>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function RowActions({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex flex-wrap items-center justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}

export function IconButton({
  children,
  onClick,
  danger = false,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`inline-flex h-8 items-center rounded-[var(--radius-sm)] px-2.5 text-xs font-semibold transition ${
        danger
          ? "text-[var(--danger)] hover:bg-[var(--danger)]/10"
          : "text-[var(--accent)] hover:bg-[var(--accent-soft)]"
      }`}
    >
      {children}
    </button>
  );
}
