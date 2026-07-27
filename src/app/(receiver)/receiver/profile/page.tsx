"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Button, FormGrid, PageShell, Panel, TextField } from "@/components/ui/primitives";
import { receiverService } from "@/services/receiver";

export default function ReceiverProfilePage() {
  const qc = useQueryClient();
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

  return (
    <PageShell
      title="Profile"
      description="Keep your phone number accurate — parcels are matched to you by recipient phone."
    >
      <div className="max-w-4xl space-y-4">
        <Panel className="p-4">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-base font-semibold">
            Personal information
          </h2>
          <form
            className="space-y-3"
            onSubmit={profileForm.handleSubmit((v) => updateProfile.mutate(v))}
          >
            <FormGrid>
              <TextField label="Email" type="email" {...profileForm.register("email")} />
              <TextField label="Phone" {...profileForm.register("phone")} />
              <TextField label="First name" {...profileForm.register("first_name")} />
              <TextField label="Last name" {...profileForm.register("last_name")} />
            </FormGrid>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving…" : "Save profile"}
            </Button>
          </form>
        </Panel>

        <Panel className="p-4">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-base font-semibold">
            Change password
          </h2>
          <form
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
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? "Updating…" : "Update password"}
            </Button>
          </form>
        </Panel>
      </div>
    </PageShell>
  );
}
