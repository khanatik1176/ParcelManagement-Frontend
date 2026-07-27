import { AuthGuard } from "@/components/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { adminNav } from "@/lib/admin-nav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["SUPER_ADMIN"]}>
      <AppShell
        title="Super Admin"
        nav={adminNav}
        homeHref="/admin"
        profileHref="/admin/settings"
        profileLabel="System Settings"
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
