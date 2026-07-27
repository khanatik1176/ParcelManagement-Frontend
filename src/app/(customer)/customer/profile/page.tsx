"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Lock, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  ProfileHero,
  ProfileSection,
  ProfileTabs,
  TabPanel,
} from "@/components/account/ProfileStudio";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { customerService } from "@/services/customer";

export default function CustomerProfilePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState("personal");
  const profileQuery = useQuery({
    queryKey: ["customer", "profile"],
    queryFn: () => customerService.profile(),
  });

  const profileForm = useForm({
    values: {
      email: profileQuery.data?.email ?? "",
      first_name: profileQuery.data?.first_name ?? "",
      last_name: profileQuery.data?.last_name ?? "",
      phone: profileQuery.data?.phone ?? "",
    },
  });

  const businessForm = useForm({
    values: {
      business_name: profileQuery.data?.profile?.business_name ?? "",
      bank_name: profileQuery.data?.profile?.bank_name ?? "",
      bank_account: profileQuery.data?.profile?.bank_account ?? "",
      pickup_address: profileQuery.data?.profile?.pickup_address ?? "",
    },
  });

  const passwordForm = useForm({
    defaultValues: { current_password: "", new_password: "" },
  });

  const updateProfile = useMutation({
    mutationFn: (v: Record<string, string>) => customerService.updateProfile(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customer", "profile"] }),
  });

  const updateBusiness = useMutation({
    mutationFn: (v: Record<string, string>) => customerService.updateBusiness(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customer", "profile"] }),
  });

  const changePassword = useMutation({
    mutationFn: (v: { current_password: string; new_password: string }) =>
      customerService.changePassword(v.current_password, v.new_password),
    onSuccess: () => passwordForm.reset(),
  });

  const data = profileQuery.data;
  const fullName =
    [data?.first_name, data?.last_name].filter(Boolean).join(" ") ||
    data?.username ||
    "Merchant";
  const initials = (
    (data?.first_name?.[0] || "") + (data?.last_name?.[0] || "") ||
    data?.username?.slice(0, 2) ||
    "M"
  ).toUpperCase();

  return (
    <PageShell
      title="Profile"
      description="Shape your merchant identity, settlement details, and account security."
    >
      <ProfileHero
        initials={initials}
        title={fullName}
        subtitle={data?.profile?.business_name || "Merchant account"}
        badges={["Merchant", data?.username ? `@${data.username}` : ""].filter(Boolean)}
        meta={[
          { label: "Phone", value: data?.phone || "—" },
          { label: "Email", value: data?.email || "—" },
          { label: "Bank", value: data?.profile?.bank_name || "—" },
          { label: "Pickup", value: data?.profile?.pickup_address?.slice(0, 28) || "—" },
        ]}
      />

      <ProfileTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "personal", label: "Personal", icon: UserRound },
          { id: "business", label: "Business", icon: Building2 },
          { id: "security", label: "Security", icon: Lock },
        ]}
      />

      <TabPanel active={tab} id="personal">
        <ProfileSection
          title="Personal information"
          description="How Corvora addresses you across bookings and support."
          icon={UserRound}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {updateProfile.isSuccess ? "Profile updated." : "Changes apply instantly."}
              </p>
              <Button
                type="submit"
                form="customer-personal"
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? "Saving…" : "Save profile"}
              </Button>
            </>
          }
        >
          <form
            id="customer-personal"
            className="space-y-3"
            onSubmit={profileForm.handleSubmit((v) => updateProfile.mutate(v))}
          >
            <FormGrid>
              <TextField label="Email" type="email" {...profileForm.register("email")} />
              <TextField label="Phone" {...profileForm.register("phone")} />
              <TextField label="First name" {...profileForm.register("first_name")} />
              <TextField label="Last name" {...profileForm.register("last_name")} />
            </FormGrid>
          </form>
        </ProfileSection>
      </TabPanel>

      <TabPanel active={tab} id="business">
        <ProfileSection
          title="Business & settlements"
          description="Pickup location and bank details for COD payouts."
          icon={Building2}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {updateBusiness.isSuccess ? "Business info saved." : "Used for merchant settlements."}
              </p>
              <Button
                type="submit"
                form="customer-business"
                disabled={updateBusiness.isPending}
              >
                {updateBusiness.isPending ? "Saving…" : "Save business"}
              </Button>
            </>
          }
        >
          <form
            id="customer-business"
            className="space-y-3"
            onSubmit={businessForm.handleSubmit((v) => updateBusiness.mutate(v))}
          >
            <FormGrid>
              <TextField label="Business name" {...businessForm.register("business_name")} />
              <TextField label="Bank name" {...businessForm.register("bank_name")} />
              <TextField label="Bank account" {...businessForm.register("bank_account")} />
              <TextField label="Pickup address" {...businessForm.register("pickup_address")} />
            </FormGrid>
          </form>
        </ProfileSection>
      </TabPanel>

      <TabPanel active={tab} id="security">
        <ProfileSection
          title="Change password"
          description="Use a strong password you do not reuse elsewhere."
          icon={Lock}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {changePassword.isSuccess
                  ? "Password updated."
                  : changePassword.isError
                    ? "Could not update password."
                    : "Minimum 8 characters."}
              </p>
              <Button
                type="submit"
                form="customer-password"
                disabled={changePassword.isPending}
              >
                {changePassword.isPending ? "Updating…" : "Update password"}
              </Button>
            </>
          }
        >
          <form
            id="customer-password"
            className="space-y-3"
            onSubmit={passwordForm.handleSubmit((v) => changePassword.mutate(v))}
          >
            <FormGrid>
              <TextField
                label="Current password"
                type="password"
                {...passwordForm.register("current_password", { required: true })}
              />
              <TextField
                label="New password"
                type="password"
                {...passwordForm.register("new_password", { required: true, minLength: 8 })}
              />
            </FormGrid>
          </form>
        </ProfileSection>
      </TabPanel>
    </PageShell>
  );
}
