"use client";

import { useAuth } from "@/context/AuthContext";
import { ProfileHero, ProfileSection } from "@/components/account/ProfileStudio";
import { PageShell } from "@/components/ui/primitives";
import { Building2, UserRound } from "lucide-react";

export default function ManagerProfilePage() {
  const { user } = useAuth();
  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.username ||
    "Manager";
  const initials = (
    (user?.first_name?.[0] || "") + (user?.last_name?.[0] || "") ||
    user?.username?.slice(0, 2) ||
    "M"
  ).toUpperCase();

  return (
    <PageShell
      title="Profile"
      description="Your hub manager identity on Corvora."
    >
      <ProfileHero
        initials={initials}
        title={fullName}
        subtitle={user?.branch_name || "Branch manager"}
        badges={["Manager", user?.username ? `@${user.username}` : ""].filter(Boolean)}
        meta={[
          { label: "Phone", value: user?.phone || "—" },
          { label: "Email", value: user?.email || "—" },
          { label: "Hub", value: user?.branch_name || "—" },
          { label: "Role", value: user?.role?.name || "Manager" },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ProfileSection
          title="Account"
          description="Details synced from your Corvora login."
          icon={UserRound}
        >
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Username", value: user?.username },
              { label: "Full name", value: fullName },
              { label: "Email", value: user?.email },
              { label: "Phone", value: user?.phone },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2.5"
              >
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {row.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {row.value || "—"}
                </dd>
              </div>
            ))}
          </dl>
        </ProfileSection>

        <ProfileSection
          title="Hub assignment"
          description="Parcels and riders under your branch."
          icon={Building2}
        >
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 px-4 py-6 text-center">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--foreground)]">
              {user?.branch_name || "No hub linked"}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Contact Super Admin if your hub assignment needs updating.
            </p>
          </div>
        </ProfileSection>
      </div>
    </PageShell>
  );
}
