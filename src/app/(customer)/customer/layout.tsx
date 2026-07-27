import { AuthGuard } from "@/components/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { customerNav } from "@/lib/customer-nav";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <AppShell
        title="Customer"
        nav={customerNav}
        homeHref="/customer"
        profileHref="/customer/profile"
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
