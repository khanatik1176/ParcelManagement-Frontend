"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Button, FormGrid, PageShell, Panel, TextField } from "@/components/ui/primitives";
import { customerService } from "@/services/customer";

export default function CustomerProfilePage() {
  const qc = useQueryClient();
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

  return (
    <PageShell title="Profile" description="Manage your account, business, and security details.">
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
            Business information
          </h2>
          <form
            className="space-y-3"
            onSubmit={businessForm.handleSubmit((v) => updateBusiness.mutate(v))}
          >
            <FormGrid>
              <TextField label="Business name" {...businessForm.register("business_name")} />
              <TextField label="Bank name" {...businessForm.register("bank_name")} />
              <TextField label="Bank account" {...businessForm.register("bank_account")} />
              <TextField label="Pickup address" {...businessForm.register("pickup_address")} />
            </FormGrid>
            <Button type="submit" disabled={updateBusiness.isPending}>
              {updateBusiness.isPending ? "Saving…" : "Save business info"}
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
