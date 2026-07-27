"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  Badge,
  DataTable,
  IconButton,
  RowActions,
  Td,
  Toolbar,
} from "@/components/ui/DataTable";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { branchService } from "@/services/admin";
import type { User } from "@/types/auth";

type UserApi = {
  list: (params?: { search?: string }) => Promise<User[]>;
  create: (payload: {
    username: string;
    email?: string;
    password: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    branch?: number | null;
  }) => Promise<User>;
  update: (
    id: number,
    payload: {
      email?: string;
      first_name?: string;
      last_name?: string;
      phone?: string;
      branch?: number | null;
    },
  ) => Promise<User>;
  remove: (id: number) => Promise<void>;
  resetPassword: (id: number, password: string) => Promise<void>;
  suspend: (id: number) => Promise<User>;
  activate: (id: number) => Promise<User>;
};

type FormValues = {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  branch: string;
};

const emptyForm: FormValues = {
  username: "",
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  phone: "",
  branch: "",
};

export function UserManagementPage({
  title,
  description,
  createLabel = "Add user",
  queryKey,
  service,
  showBranch = true,
}: {
  title: string;
  description?: string;
  createLabel?: string;
  queryKey: string;
  service: UserApi;
  showBranch?: boolean;
}) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: [queryKey, search],
    queryFn: () => service.list({ search: search || undefined }),
  });

  const branchesQuery = useQuery({
    queryKey: ["branches"],
    queryFn: () => branchService.list(),
    enabled: showBranch,
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const openCreate = () => {
    setEditing(null);
    setError(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setError(null);
    form.reset({
      username: user.username,
      email: user.email || "",
      password: "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      phone: user.phone || "",
      branch: user.branch ? String(user.branch) : "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setError(null);
    form.reset(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const branch = values.branch ? Number(values.branch) : null;
      if (editing) {
        return service.update(editing.id, {
          email: values.email,
          first_name: values.first_name,
          last_name: values.last_name,
          phone: values.phone,
          branch,
        });
      }
      return service.create({
        username: values.username,
        email: values.email,
        password: values.password,
        first_name: values.first_name,
        last_name: values.last_name,
        phone: values.phone,
        branch,
      });
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: () => setError("Unable to save user. Check the fields and try again."),
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      password,
    }: {
      id: number;
      action: "suspend" | "activate" | "delete" | "reset";
      password?: string;
    }) => {
      if (action === "suspend") return service.suspend(id);
      if (action === "activate") return service.activate(id);
      if (action === "delete") return service.remove(id);
      if (!password) throw new Error("Password required");
      return service.resetPassword(id, password);
    },
    onSuccess: async () => {
      setDeleteTarget(null);
      setResetTarget(null);
      setResetPassword("");
      await qc.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  const users = usersQuery.data ?? [];

  return (
    <PageShell
      title={title}
      description={description ?? "Create, edit, and manage account access."}
      actions={
        <Button type="button" onClick={openCreate}>
          {createLabel}
        </Button>
      }
    >
      <Toolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search username, email, phone…"
      />

      <DataTable
        columns={["User", "Branch", "Status", ""]}
        colSpan={4}
        loading={usersQuery.isLoading}
        isEmpty={!users.length}
        empty="No users match your search."
      >
        {users.map((user) => (
          <tr key={user.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <p className="font-medium">{user.username}</p>
              <p className="text-xs text-[var(--muted)]">
                {[user.email, user.phone].filter(Boolean).join(" · ") || "—"}
              </p>
            </Td>
            <Td>{user.branch_name || "—"}</Td>
            <Td>
              <Badge
                tone={
                  user.is_suspended ? "danger" : user.is_active ? "success" : "neutral"
                }
              >
                {user.is_suspended ? "Suspended" : user.is_active ? "Active" : "Inactive"}
              </Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="Edit" onClick={() => openEdit(user)}>
                  Edit
                </IconButton>
                <IconButton
                  title="Toggle status"
                  onClick={() =>
                    actionMutation.mutate({
                      id: user.id,
                      action: user.is_suspended || !user.is_active ? "activate" : "suspend",
                    })
                  }
                >
                  {user.is_suspended || !user.is_active ? "Activate" : "Suspend"}
                </IconButton>
                <IconButton title="Reset password" onClick={() => setResetTarget(user)}>
                  Reset PW
                </IconButton>
                <IconButton danger title="Delete" onClick={() => setDeleteTarget(user)}>
                  Delete
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit ${editing.username}` : `New ${title.slice(0, -1)}`}
        description={
          editing ? "Update profile details for this account." : "Fill in the details to create an account."
        }
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="user-form"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="user-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
        >
          <FormGrid>
            {!editing ? (
              <TextField label="Username" {...form.register("username", { required: true })} />
            ) : null}
            <TextField label="Email" type="email" {...form.register("email")} />
            {!editing ? (
              <TextField
                label="Password"
                type="password"
                hint="Minimum 8 characters"
                {...form.register("password", { required: true, minLength: 8 })}
              />
            ) : null}
            <TextField label="First name" {...form.register("first_name")} />
            <TextField label="Last name" {...form.register("last_name")} />
            <TextField label="Phone" {...form.register("phone")} />
            {showBranch ? (
              <SelectField label="Branch" {...form.register("branch")}>
                <option value="">Unassigned</option>
                {branchesQuery.data?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </SelectField>
            ) : null}
          </FormGrid>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete user?"
        description={`Delete ${deleteTarget?.username}? This removes the account.`}
        confirmLabel="Delete"
        danger
        loading={actionMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            actionMutation.mutate({ id: deleteTarget.id, action: "delete" });
          }
        }}
      />

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => {
          setResetTarget(null);
          setResetPassword("");
        }}
        title="Reset password"
        description={`Set a new password for ${resetTarget?.username}.`}
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setResetTarget(null);
                setResetPassword("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={resetPassword.length < 8 || actionMutation.isPending}
              onClick={() => {
                if (resetTarget) {
                  actionMutation.mutate({
                    id: resetTarget.id,
                    action: "reset",
                    password: resetPassword,
                  });
                }
              }}
            >
              Update password
            </Button>
          </>
        }
      >
        <TextField
          label="New password"
          type="password"
          value={resetPassword}
          onChange={(e) => setResetPassword(e.target.value)}
          hint="Minimum 8 characters"
        />
      </Modal>
    </PageShell>
  );
}
