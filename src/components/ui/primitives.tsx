"use client";

import { motion } from "framer-motion";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

import { FadeIn } from "@/components/ui/motion";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "soft" | "danger";
  size?: "sm" | "md" | "lg";
};

export function Button({
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  const sizes =
    size === "sm"
      ? "h-8 px-3 text-xs rounded-[var(--radius-sm)]"
      : size === "lg"
        ? "h-11 px-5 text-sm rounded-[var(--radius)]"
        : "h-10 px-4 text-sm rounded-[var(--radius-sm)]";
  const base = `inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${sizes}`;
  const styles =
    variant === "primary"
      ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[var(--shadow)] hover:bg-[var(--accent-hover)]"
      : variant === "soft"
        ? "bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
        : variant === "danger"
          ? "bg-[var(--danger)] text-white shadow-[var(--shadow)] hover:brightness-110"
          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}

const fieldLabel =
  "text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]";
const fieldControl =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--ring)]";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, className = "", id, ...props }: InputProps) {
  const fieldId = id ?? props.name;
  return (
    <label className="block space-y-1.5" htmlFor={fieldId}>
      <span className={fieldLabel}>{label}</span>
      <input id={fieldId} className={`h-11 ${fieldControl} ${className}`} {...props} />
      {hint && !error ? <span className="block text-xs text-[var(--muted)]">{hint}</span> : null}
      {error ? <span className="block text-xs font-medium text-[var(--danger)]">{error}</span> : null}
    </label>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
};

export function SelectField({ label, className = "", id, children, ...props }: SelectProps) {
  const fieldId = id ?? props.name;
  return (
    <label className="block space-y-1.5" htmlFor={fieldId}>
      <span className={fieldLabel}>{label}</span>
      <select id={fieldId} className={`h-11 ${fieldControl} ${className}`} {...props}>
        {children}
      </select>
    </label>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function TextAreaField({ label, error, className = "", id, ...props }: TextAreaProps) {
  const fieldId = id ?? props.name;
  return (
    <label className="block space-y-1.5" htmlFor={fieldId}>
      <span className={fieldLabel}>{label}</span>
      <textarea
        id={fieldId}
        className={`min-h-28 py-2.5 ${fieldControl} ${className}`}
        {...props}
      />
      {error ? <span className="block text-xs font-medium text-[var(--danger)]">{error}</span> : null}
    </label>
  );
}

export function PageShell({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <FadeIn className="w-full px-4 py-4 md:px-6 md:py-5">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 h-1 w-10 rounded-full bg-[var(--accent)]" />
          <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] font-semibold leading-tight tracking-tight text-[var(--foreground)] md:text-[2rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {children}
    </FadeIn>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-4 shadow-[var(--shadow)]"
    >
      <div className="absolute inset-y-0 left-0 w-1 bg-[var(--accent)]" />
      <p className="pl-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-2 pl-2 font-[family-name:var(--font-display)] text-[1.75rem] font-semibold tracking-tight text-[var(--foreground)]">
        {value}
      </p>
      {hint ? <p className="mt-1 pl-2 text-xs text-[var(--muted)]">{hint}</p> : null}
    </motion.div>
  );
}

export function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3.5 sm:grid-cols-2">{children}</div>;
}
