"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { managerNav } from "@/lib/manager-nav";

export function ManagerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Parcel Management
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-tight">
          Manager
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {user?.username}
          {user?.branch_name ? ` · ${user.branch_name}` : ""}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {managerNav.map((section) => (
          <div key={section.title} className="mb-5">
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
              {section.title}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active =
                  item.href === "/manager"
                    ? pathname === "/manager"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`block rounded-md px-3 py-2 text-sm transition ${
                        active
                          ? "bg-[var(--accent)] text-white"
                          : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[var(--border)] p-4">
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            logout();
            router.replace("/login");
          }}
        >
          Sign out
        </Button>
      </div>
    </aside>
  );
}
