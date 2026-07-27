"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  ProfileHero,
  ProfileSection,
  ProfileTabs,
  TabPanel,
} from "@/components/account/ProfileStudio";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { receiverService } from "@/services/receiver";

export default function ReceiverProfilePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState("personal");
  const profileQuery = useQuery({
    queryKey: ["receiver", "profile"],
    queryFn: () => receiverService.profile(),
  });

  const profileForm = useForm({
    values: {
      email: profileQuery.data?.email ?? "",
      first_name: profileQuery.data?.first_name ?? "",
      last_name: profileQuery.data?.last_name ?? "",
      phone: profileQuery.data?.phone ?? "",
    },
  });

  const passwordForm = useForm({
    defaultValues: { current_password: "", new_password: "" },
  });

  const updateProfile = useMutation({
    mutationFn: (v: Record<string, string>) => receiverService.updateProfile(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["receiver", "profile"] }),
  });

  const changePassword = useMutation({
    mutationFn: (v: { current_password: string; new_password: string }) =>
      receiverService.changePassword(v.current_password, v.new_password),
    onSuccess: () => passwordForm.reset(),
  });

  const data = profileQuery.data;
  const fullName =
    [data?.first_name, data?.last_name].filter(Boolean).join(" ") ||
    data?.username ||
    "Receiver";
  const initials = (
    (data?.first_name?.[0] || "") + (data?.last_name?.[0] || "") ||
    data?.username?.slice(0, 2) ||
    "R"
  ).toUpperCase();

  return (
    <PageShell
      title="Profile"
      description="Keep your phone number accurate — parcels are matched to you by recipient phone."
    >
      <ProfileHero
        initials={initials}
        title={fullName}
        subtitle="Receiver account"
        badges={["Receiver", data?.username ? `@${data.username}` : ""].filter(Boolean)}
        meta={[
          { label: "Phone", value: data?.phone || "—" },
          { label: "Email", value: data?.email || "—" },
        ]}
      />

      <ProfileTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "personal", label: "Personal", icon: UserRound },
          { id: "security", label: "Security", icon: Lock },
        ]}
      />

      <TabPanel active={tab} id="personal">
        <ProfileSection
          title="Personal information"
          description="Your phone is the key to tracking and confirming deliveries."
          icon={UserRound}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {updateProfile.isSuccess
                  ? "Profile updated."
                  : "Use the same number merchants put on parcels."}
              </p>
              <Button
                type="submit"
                form="receiver-personal"
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? "Saving…" : "Save profile"}
              </Button>
            </>
          }
        >
          <form
            id="receiver-personal"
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

      <TabPanel active={tab} id="security">
        <ProfileSection
          title="Change password"
          description="Secure your receiver account."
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
                form="receiver-password"
                disabled={changePassword.isPending}
              >
                {changePassword.isPending ? "Updating…" : "Update password"}
              </Button>
            </>
          }
        >
          <form
            id="receiver-password"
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
