"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/context/AuthContext";
import type { RoleCode } from "@/types/auth";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: RoleCode[];
  redirectTo?: string;
}

export function AuthGuard({
  children,
  allowedRoles,
  redirectTo = "/login",
}: AuthGuardProps) {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isBootstrapping) return;

    if (!isAuthenticated) {
      const next = encodeURIComponent(window.location.pathname);
      router.replace(`${redirectTo}?next=${next}`);
      return;
    }

    if (allowedRoles?.length) {
      const role = user?.role?.code;
      if (!role || !allowedRoles.includes(role)) {
        router.replace(redirectTo);
      }
    }
  }, [
    allowedRoles,
    isAuthenticated,
    isBootstrapping,
    redirectTo,
    router,
    user?.role?.code,
  ]);

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-start px-4 text-sm text-[var(--muted)]">
        Loading session…
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (allowedRoles?.length) {
    const role = user?.role?.code;
    if (!role || !allowedRoles.includes(role)) {
      return null;
    }
  }

  return <>{children}</>;
}
