"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/context/AuthContext";

export function UserMenu({
  subtitle,
  profileHref,
  profileLabel = "Profile",
}: {
  subtitle?: string;
  profileHref?: string;
  profileLabel?: string;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const initials = (
    (user?.first_name?.[0] || "") + (user?.last_name?.[0] || "") ||
    user?.username?.slice(0, 2) ||
    "?"
  ).toUpperCase();

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.username ||
    "Account";

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex max-w-[14rem] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pr-2 pl-1 shadow-[var(--shadow)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
      >
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(145deg,var(--accent),#3d0810)] text-[11px] font-bold text-white">
          {initials}
          <span className="absolute right-0.5 bottom-0.5 h-2 w-2 rounded-full border-2 border-[var(--surface)] bg-[var(--success)]" />
        </span>
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-[7.5rem] truncate text-xs font-semibold leading-tight text-[var(--foreground)]">
            {displayName}
          </span>
          <span className="block max-w-[7.5rem] truncate text-[10px] leading-tight text-[var(--muted)]">
            {subtitle || user?.role?.name}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-64 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
          >
            <div className="relative overflow-hidden border-b border-[var(--border)] px-3.5 py-3">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%)]" />
              <div className="relative flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,var(--accent),#3d0810)] text-sm font-bold text-white shadow-[var(--shadow)]">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[var(--muted)]">
                    @{user?.username}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
                    {subtitle || user?.role?.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-1.5">
              {profileHref ? (
                <Link
                  href={profileHref}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block leading-tight">{profileLabel}</span>
                    <span className="block text-[11px] font-normal text-[var(--muted)]">
                      Account & preferences
                    </span>
                  </span>
                </Link>
              ) : null}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  logout();
                  router.replace("/login");
                }}
                className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2.5 text-sm font-medium text-[var(--danger)] transition hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]">
                  <LogOut className="h-4 w-4" />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block leading-tight">Sign out</span>
                  <span className="block text-[11px] font-normal text-[var(--muted)]">
                    End this session
                  </span>
                </span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
