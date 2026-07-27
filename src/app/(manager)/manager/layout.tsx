import { AuthGuard } from "@/components/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { managerNav } from "@/lib/manager-nav";

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["MANAGER"]}>
      <AppShell
        title="Manager"
        nav={managerNav}
        homeHref="/manager"
        profileHref="/manager/profile"
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
