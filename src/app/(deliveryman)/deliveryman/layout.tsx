import { AuthGuard } from "@/components/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { deliverymanNav } from "@/lib/deliveryman-nav";

export default function DeliverymanLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["DELIVERY_MAN"]}>
      <AppShell
        title="Deliveryman"
        nav={deliverymanNav}
        homeHref="/deliveryman"
        profileHref="/deliveryman/profile"
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
