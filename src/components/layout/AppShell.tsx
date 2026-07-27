"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  Boxes,
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Package,
  Settings,
  Shield,
  Truck,
  Users,
  Wallet,
  Bell,
  DatabaseBackup,
  ScrollText,
  Tags,
  Route,
  CircleDollarSign,
  MessageSquareWarning,
  Warehouse,
  UserRound,
} from "lucide-react";

import { BrandMark } from "@/components/brand/BrandMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PageTransition } from "@/components/ui/motion";
import { useAuth } from "@/context/AuthContext";
import { brand } from "@/lib/brand";

export type ShellNavSection = {
  title: string;
  items: Array<{ href: string; label: string }>;
};

function iconFor(href: string, label: string) {
  const h = href.toLowerCase();
  const l = label.toLowerCase();
  if (h.endsWith("/admin") || h.endsWith("/manager") || h.endsWith("/customer") || h.endsWith("/deliveryman") || h.endsWith("/receiver"))
    return LayoutDashboard;
  if (h.includes("branch")) return Building2;
  if (h.includes("parcel")) return Package;
  if (h.includes("manager") || h.includes("customer") || h.includes("deliverymen") || h.includes("receiver") || h.includes("user"))
    return Users;
  if (h.includes("pricing") || h.includes("tag")) return Tags;
  if (h.includes("finance") || h.includes("payment") || h.includes("cod") || h.includes("earning") || h.includes("wallet"))
    return Wallet;
  if (h.includes("report")) return FileText;
  if (h.includes("notif")) return Bell;
  if (h.includes("setting")) return Settings;
  if (h.includes("role") || h.includes("permission")) return Shield;
  if (h.includes("audit")) return ScrollText;
  if (h.includes("backup")) return DatabaseBackup;
  if (h.includes("pickup")) return MapPinned;
  if (h.includes("assign") || h.includes("route")) return Route;
  if (h.includes("inventory") || h.includes("stock")) return Warehouse;
  if (h.includes("complaint") || h.includes("support")) return MessageSquareWarning;
  if (h.includes("monitor")) return ClipboardList;
  if (h.includes("attendance")) return ClipboardList;
  if (h.includes("profile")) return UserRound;
  if (h.includes("truck") || l.includes("rider")) return Truck;
  if (h.includes("settlement") || l.includes("settlement")) return CircleDollarSign;
  return Boxes;
}

export function AppShell({
  title,
  subtitle,
  nav,
  homeHref,
  children,
}: {
  title: string;
  subtitle?: string;
  nav: ShellNavSection[];
  homeHref: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const pageLabel =
    nav.flatMap((s) => s.items).find((i) =>
      i.href === homeHref
        ? pathname === homeHref
        : pathname === i.href || pathname.startsWith(`${i.href}/`),
    )?.label ?? title;

  return (
    <div className="flex min-h-screen app-canvas">
      <aside
        className="sticky top-0 z-30 flex h-screen w-[15.75rem] shrink-0 flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)] shadow-[var(--shadow)] md:w-[16.5rem]"
      >
        <div className="relative overflow-hidden border-b border-[var(--sidebar-border)] px-4 py-5">
          <div className="flex items-center gap-3">
            <BrandMark size={40} className="rounded-xl ring-1 ring-[var(--sidebar-border)]" />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-[var(--sidebar-foreground)]">
                {brand.name}
              </p>
              <p className="truncate text-[11px] text-[var(--sidebar-muted)]">{title}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          {nav.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--sidebar-muted)]">
                {section.title}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const active =
                    item.href === homeHref
                      ? pathname === homeHref
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = iconFor(item.href, item.label);
                  return (
                    <li key={item.href}>
                      <Link href={item.href} className="block">
                        <motion.span
                          whileTap={{ scale: 0.98 }}
                          className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition ${
                            active
                              ? "bg-[var(--sidebar-active)] font-semibold text-[var(--sidebar-active-fg)] shadow-[var(--sidebar-active-shadow)]"
                              : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-hover)]"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 opacity-90" strokeWidth={2} />
                          <span className="truncate">{item.label}</span>
                        </motion.span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-auto">
        <header className="glass-topbar sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] px-4 md:px-6">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              {title}
            </p>
            <p className="truncate font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight">
              {pageLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden min-w-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 shadow-[var(--shadow)] sm:flex">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-[var(--accent-foreground)]">
                {(user?.username || "?").slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 pr-1">
                <span className="block max-w-[8rem] truncate text-xs font-medium leading-tight">
                  {user?.username}
                </span>
                <span className="block max-w-[8rem] truncate text-[10px] text-[var(--muted)] leading-tight">
                  {subtitle || user?.role?.name}
                </span>
              </span>
            </div>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--foreground)] shadow-[var(--shadow)] transition hover:bg-[var(--surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        <PageTransition>{children}</PageTransition>
      </div>
    </div>
  );
}
