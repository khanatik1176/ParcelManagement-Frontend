import { AuthGuard } from "@/components/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { receiverNav } from "@/lib/receiver-nav";

export default function ReceiverLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["RECEIVER"]}>
      <AppShell
        title="Receiver"
        nav={receiverNav}
        homeHref="/receiver"
        profileHref="/receiver/profile"
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
