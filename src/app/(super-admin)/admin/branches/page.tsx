"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { branchService, managerService } from "@/services/admin";
import type { Branch } from "@/types/auth";

type FormValues = {
  name: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  coverage_area: string;
  manager: string;
  status: "ACTIVE" | "INACTIVE";
};

const emptyForm: FormValues = {
  name: "",
  code: "",
  address: "",
  phone: "",
  email: "",
  coverage_area: "",
  manager: "",
  status: "ACTIVE",
};

export default function BranchesPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);

  const branchesQuery = useQuery({
    queryKey: ["branches", search],
    queryFn: () => branchService.list({ search: search || undefined }),
  });

  const managersQuery = useQuery({
    queryKey: ["managers"],
    queryFn: () => managerService.list(),
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (branch: Branch) => {
    setEditing(branch);
    form.reset({
      name: branch.name,
      code: branch.code,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      coverage_area: branch.coverage_area,
      manager: branch.manager ? String(branch.manager) : "",
      status: branch.status,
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
      const payload = {
        ...values,
        manager: values.manager ? Number(values.manager) : null,
      };
      if (editing) {
        return branchService.update(editing.id, payload);
      }
      return branchService.create(payload);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => branchService.remove(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });

  const branches = branchesQuery.data ?? [];

  return (
    <PageShell
      title="Branches"
      description="Manage branch locations, coverage, and assigned managers."
      actions={<Button type="button" onClick={openCreate}>Add branch</Button>}
    >
      <Toolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search branches…" />

      <DataTable
        columns={["Branch", "Manager", "Status", ""]}
        colSpan={4}
        loading={branchesQuery.isLoading}
        isEmpty={!branches.length}
        empty="No branches match your search."
      >
        {branches.map((branch) => (
          <tr key={branch.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <p className="font-medium">
                {branch.name} ({branch.code})
              </p>
              <p className="text-xs text-[var(--muted)]">{branch.address}</p>
            </Td>
            <Td>{branch.manager_name || "—"}</Td>
            <Td>
              <Badge tone={branch.status === "ACTIVE" ? "success" : "neutral"}>
                {branch.status}
              </Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="Edit" onClick={() => openEdit(branch)}>
                  Edit
                </IconButton>
                <IconButton danger title="Delete" onClick={() => setDeleteTarget(branch)}>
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
        title={editing ? `Edit ${editing.name}` : "New branch"}
        description={editing ? "Update branch details." : "Fill in the details to create a branch."}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="branch-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="branch-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
        >
          <FormGrid>
            <TextField label="Name" {...form.register("name", { required: true })} />
            <TextField label="Code" {...form.register("code", { required: true })} />
            <TextField label="Address" {...form.register("address", { required: true })} />
            <TextField label="Phone" {...form.register("phone")} />
            <TextField label="Email" type="email" {...form.register("email")} />
            <TextField label="Coverage area" {...form.register("coverage_area")} />
            <SelectField label="Branch manager" {...form.register("manager")}>
              <option value="">Unassigned</option>
              {managersQuery.data?.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.username}
                </option>
              ))}
            </SelectField>
            <SelectField label="Status" {...form.register("status")}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </SelectField>
          </FormGrid>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete branch?"
        description={`Delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </PageShell>
  );
}
