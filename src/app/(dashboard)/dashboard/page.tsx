"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Button, PageShell } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { useHealthQuery } from "@/hooks/useAuthQueries";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const health = useHealthQuery();

  useEffect(() => {
    if (user?.role?.code === "SUPER_ADMIN") router.replace("/admin");
    else if (user?.role?.code === "MANAGER") router.replace("/manager");
    else if (user?.role?.code === "CUSTOMER") router.replace("/customer");
    else if (user?.role?.code === "DELIVERY_MAN") router.replace("/deliveryman");
    else if (user?.role?.code === "RECEIVER") router.replace("/receiver");
  }, [router, user?.role?.code]);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <PageShell
        title="Dashboard"
        actions={
          <Button
            variant="ghost"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            Sign out
          </Button>
        }
      >
        <section className="animate-rise space-y-4 rounded border border-[var(--border)] bg-[var(--surface)] p-3">
          <p className="text-sm text-[var(--muted)]">Signed in as</p>
          <p className="font-[family-name:var(--font-display)] text-2xl">
            {user?.username}
          </p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[var(--muted)]">Role</dt>
              <dd className="font-medium">
                {user?.role ? `${user.role.name} (${user.role.code})` : "Unassigned"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">API health</dt>
              <dd className="font-medium">
                {health.isLoading
                  ? "Checking…"
                  : health.isError
                    ? "Unreachable"
                    : "OK"}
              </dd>
            </div>
          </dl>
        </section>
      </PageShell>
    </main>
  );
}
