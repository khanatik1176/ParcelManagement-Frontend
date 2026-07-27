"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bike, Lock, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  ProfileHero,
  ProfileSection,
  ProfileTabs,
  TabPanel,
} from "@/components/account/ProfileStudio";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanProfilePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState("personal");
  const profileQuery = useQuery({
    queryKey: ["deliveryman", "profile"],
    queryFn: () => deliverymanService.profile(),
  });

  const profileForm = useForm({
    values: {
      email: profileQuery.data?.email ?? "",
      first_name: profileQuery.data?.first_name ?? "",
      last_name: profileQuery.data?.last_name ?? "",
      phone: profileQuery.data?.phone ?? "",
    },
  });

  const vehicleForm = useForm({
    values: {
      vehicle_type: profileQuery.data?.profile?.vehicle_type ?? "",
      vehicle_number: profileQuery.data?.profile?.vehicle_number ?? "",
      emergency_contact: profileQuery.data?.profile?.emergency_contact ?? "",
    },
  });

  const passwordForm = useForm({
    defaultValues: { current_password: "", new_password: "" },
  });

  const updateProfile = useMutation({
    mutationFn: (v: Record<string, string>) => deliverymanService.updateProfile(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deliveryman", "profile"] }),
  });

  const updateVehicle = useMutation({
    mutationFn: (v: Record<string, string>) => deliverymanService.updateVehicle(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deliveryman", "profile"] }),
  });

  const changePassword = useMutation({
    mutationFn: (v: { current_password: string; new_password: string }) =>
      deliverymanService.changePassword(v.current_password, v.new_password),
    onSuccess: () => passwordForm.reset(),
  });

  const data = profileQuery.data;
  const fullName =
    [data?.first_name, data?.last_name].filter(Boolean).join(" ") ||
    data?.username ||
    "Rider";
  const initials = (
    (data?.first_name?.[0] || "") + (data?.last_name?.[0] || "") ||
    data?.username?.slice(0, 2) ||
    "R"
  ).toUpperCase();

  return (
    <PageShell
      title="Profile"
      description="Keep your rider identity, vehicle, and security details current."
    >
      <ProfileHero
        initials={initials}
        title={fullName}
        subtitle={
          data?.profile?.vehicle_type
            ? `${data.profile.vehicle_type} · ${data.profile.vehicle_number || "No plate"}`
            : "Delivery rider"
        }
        badges={["Rider", data?.username ? `@${data.username}` : ""].filter(Boolean)}
        meta={[
          { label: "Phone", value: data?.phone || "—" },
          { label: "Email", value: data?.email || "—" },
          { label: "Vehicle", value: data?.profile?.vehicle_type || "—" },
          { label: "Plate", value: data?.profile?.vehicle_number || "—" },
        ]}
      />

      <ProfileTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "personal", label: "Personal", icon: UserRound },
          { id: "vehicle", label: "Vehicle", icon: Bike },
          { id: "security", label: "Security", icon: Lock },
        ]}
      />

      <TabPanel active={tab} id="personal">
        <ProfileSection
          title="Personal information"
          description="Contact details used for hub assignments and COD."
          icon={UserRound}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {updateProfile.isSuccess ? "Profile updated." : "Keep your phone reachable."}
              </p>
              <Button
                type="submit"
                form="rider-personal"
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? "Saving…" : "Save profile"}
              </Button>
            </>
          }
        >
          <form
            id="rider-personal"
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

      <TabPanel active={tab} id="vehicle">
        <ProfileSection
          title="Vehicle information"
          description="Shown to managers when assigning delivery routes."
          icon={Bike}
          footer={
            <>
              <p className="text-xs text-[var(--muted)]">
                {updateVehicle.isSuccess ? "Vehicle saved." : "Use Bangladesh plate format."}
              </p>
              <Button
                type="submit"
                form="rider-vehicle"
                disabled={updateVehicle.isPending}
              >
                {updateVehicle.isPending ? "Saving…" : "Save vehicle"}
              </Button>
            </>
          }
        >
          <form
            id="rider-vehicle"
            className="space-y-3"
            onSubmit={vehicleForm.handleSubmit((v) => updateVehicle.mutate(v))}
          >
            <FormGrid>
              <TextField label="Vehicle type" {...vehicleForm.register("vehicle_type")} />
              <TextField label="Vehicle number" {...vehicleForm.register("vehicle_number")} />
              <TextField
                label="Emergency contact"
                {...vehicleForm.register("emergency_contact")}
              />
            </FormGrid>
          </form>
        </ProfileSection>
      </TabPanel>

      <TabPanel active={tab} id="security">
        <ProfileSection
          title="Change password"
          description="Protect your rider account on shared devices."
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
                form="rider-password"
                disabled={changePassword.isPending}
              >
                {changePassword.isPending ? "Updating…" : "Update password"}
              </Button>
            </>
          }
        >
          <form
            id="rider-password"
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
