"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function ProfileHero({
  initials,
  title,
  subtitle,
  meta,
  badges,
}: {
  initials: string;
  title: string;
  subtitle?: string;
  meta?: Array<{ label: string; value: string }>;
  badges?: string[];
}) {
  return (
    <div className="relative mb-5 overflow-hidden rounded-[calc(var(--radius)+4px)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]">
      <div className="absolute inset-0 bg-[linear-gradient(120deg,#5a0c18_0%,#7a1020_42%,#3d0810_100%)]" />
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(224,107,122,0.35),transparent_40%)]" />
      <div className="relative flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-end sm:justify-between md:px-7">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold text-white ring-2 ring-white/25 backdrop-blur md:h-20 md:w-20 md:text-2xl"
          >
            {initials}
          </motion.div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/65">
              Your workspace
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 text-sm text-white/75">{subtitle}</p>
            ) : null}
            {badges?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {meta?.length ? (
          <div className="grid grid-cols-2 gap-2 sm:min-w-[16rem]">
            {meta.map((item) => (
              <div
                key={item.label}
                className="rounded-[var(--radius-sm)] border border-white/15 bg-black/20 px-3 py-2 backdrop-blur"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55">
                  {item.label}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ProfileTabs({
  tabs,
  active,
  onChange,
  layoutId = "profile-tab-pill",
}: {
  tabs: Array<{ id: string; label: string; icon: LucideIcon }>;
  active: string;
  onChange: (id: string) => void;
  layoutId?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative inline-flex items-center gap-2 rounded-[var(--radius-sm)] px-3.5 py-2.5 text-sm font-semibold transition ${
              isActive
                ? "text-[var(--accent-foreground)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {isActive ? (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--accent)] shadow-[var(--shadow)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <Icon className="relative h-4 w-4" />
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProfileSection({
  title,
  description,
  icon: Icon,
  children,
  footer,
}: {
  title: string;
  description?: string;
  icon: LucideIcon;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.28, ease }}
      className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow)]"
    >
      <div className="flex items-start gap-3 border-b border-[var(--border)] bg-[var(--surface-muted)]/50 px-4 py-4 md:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--foreground)]">
            {title}
          </h3>
          {description ? (
            <p className="mt-0.5 text-sm text-[var(--muted)]">{description}</p>
          ) : null}
        </div>
      </div>
      <div className="space-y-4 p-4 md:p-5">{children}</div>
      {footer ? (
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-3 md:px-5">
          {footer}
        </div>
      ) : null}
    </motion.div>
  );
}

export function SettingsToggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left transition hover:border-[var(--border-strong)]"
    >
      <span>
        <span className="block text-sm font-semibold text-[var(--foreground)]">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-[var(--muted)]">{hint}</span> : null}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
        }`}
      >
        <motion.span
          layout
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow"
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </span>
    </button>
  );
}

export function TabPanel({ active, id, children }: { active: string; id: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      {active === id ? (
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
