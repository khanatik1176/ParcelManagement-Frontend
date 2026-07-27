"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";
import type { User } from "@/types/auth";

type FormValues = {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
};

const emptyForm: FormValues = {
  username: "",
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  phone: "",
};

export default function ManagerCustomersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [historyUser, setHistoryUser] = useState<User | null>(null);

  const customersQuery = useQuery({
    queryKey: ["manager", "customers", search],
    queryFn: () => managerService.listCustomers({ search: search || undefined }),
  });

  const historyQuery = useQuery({
    queryKey: ["manager", "customer-parcels", historyUser?.id],
    queryFn: () => managerService.customerParcels(historyUser!.id),
    enabled: Boolean(historyUser?.id),
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    form.reset({
      username: user.username,
      email: user.email || "",
      password: "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      phone: user.phone || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    form.reset(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (editing) {
        return managerService.updateCustomer(editing.id, {
          email: values.email,
          first_name: values.first_name,
          last_name: values.last_name,
          phone: values.phone,
        });
      }
      return managerService.createCustomer(values);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["manager", "customers"] });
    },
  });

  const customers = customersQuery.data ?? [];

  return (
    <PageShell
      title="Customers"
      description="Managers can register and update customers, but cannot delete them."
      actions={<Button type="button" onClick={openCreate}>Register customer</Button>}
    >
      <Toolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search customers…" />

      <DataTable
        columns={["Customer", "Phone", ""]}
        colSpan={3}
        loading={customersQuery.isLoading}
        isEmpty={!customers.length}
        empty="No customers found."
      >
        {customers.map((user) => (
          <tr key={user.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <p className="font-medium">{user.username}</p>
              <p className="text-xs text-[var(--muted)]">{user.email || "—"}</p>
            </Td>
            <Td>{user.phone || "—"}</Td>
            <Td>
              <RowActions>
                <IconButton title="Edit" onClick={() => openEdit(user)}>
                  Edit
                </IconButton>
                <IconButton title="History" onClick={() => setHistoryUser(user)}>
                  History
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit ${editing.username}` : "Register customer"}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="customer-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Register"}
            </Button>
          </>
        }
      >
        <form
          id="customer-form"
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
          </FormGrid>
        </form>
      </Modal>

      <Modal
        open={Boolean(historyUser)}
        onClose={() => setHistoryUser(null)}
        title={historyUser ? `Parcel history · ${historyUser.username}` : "Parcel history"}
        size="lg"
      >
        {historyQuery.isLoading ? (
          <p className="text-sm text-[var(--muted)]">Loading…</p>
        ) : (
          <ul className="divide-y divide-[var(--border)] text-sm">
            {historyQuery.data?.map((parcel) => (
              <li key={parcel.id} className="flex items-center justify-between py-2">
                <span className="font-medium">{parcel.tracking_number}</span>
                <span className="text-[var(--muted)]">{parcel.status}</span>
              </li>
            ))}
            {!historyQuery.data?.length ? (
              <li className="py-2 text-[var(--muted)]">No parcels.</li>
            ) : null}
          </ul>
        )}
      </Modal>
    </PageShell>
  );
}
