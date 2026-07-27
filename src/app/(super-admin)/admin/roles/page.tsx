"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { rolesAdminService, type AdminRole } from "@/services/platform";

export default function RolesPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<AdminRole | null>(null);
  const [allowed, setAllowed] = useState<Record<number, boolean>>({});

  const rolesQuery = useQuery({
    queryKey: ["platform", "roles"],
    queryFn: () => rolesAdminService.list(),
  });
  const permissionsQuery = useQuery({
    queryKey: ["platform", "permissions"],
    queryFn: () => rolesAdminService.permissions(),
  });

  const editForm = useForm<{ name: string; description: string; is_active: string }>();

  const selectRole = (role: AdminRole) => {
    setSelected(role);
    editForm.reset({
      name: role.name,
      description: role.description,
      is_active: role.is_active ? "true" : "false",
    });
    const map: Record<number, boolean> = {};
    for (const p of permissionsQuery.data ?? []) {
      const link = role.permissions.find((rp) => rp.permission === p.id);
      map[p.id] = link ? link.allowed : false;
    }
    setAllowed(map);
  };

  const closeModal = () => setSelected(null);

  const updateRole = useMutation({
    mutationFn: (values: { name: string; description: string; is_active: string }) => {
      if (!selected) throw new Error("No role");
      return rolesAdminService.update(selected.id, {
        name: values.name,
        description: values.description,
        is_active: values.is_active === "true",
      });
    },
    onSuccess: async (role) => {
      setSelected(role);
      await qc.invalidateQueries({ queryKey: ["platform", "roles"] });
    },
  });

  const savePermissions = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("No role");
      const permissions = Object.entries(allowed).map(([permission, value]) => ({
        permission: Number(permission),
        allowed: value,
      }));
      return rolesAdminService.setPermissions(selected.id, permissions);
    },
    onSuccess: async (role) => {
      setSelected(role);
      await qc.invalidateQueries({ queryKey: ["platform", "roles"] });
    },
  });

  const grouped = useMemo(() => {
    const map = new Map<string, typeof permissionsQuery.data>();
    for (const p of permissionsQuery.data ?? []) {
      const list = map.get(p.module) ?? [];
      list.push(p);
      map.set(p.module, list);
    }
    return Array.from(map.entries());
  }, [permissionsQuery.data]);

  const roles = rolesQuery.data ?? [];

  return (
    <PageShell title="Roles & Permissions" description="Manage role details and per-module permissions.">
      <DataTable
        columns={["Role", "Code", "Status", ""]}
        colSpan={4}
        loading={rolesQuery.isLoading}
        isEmpty={!roles.length}
        empty="No roles found."
      >
        {roles.map((role) => (
          <tr key={role.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>{role.name}</Td>
            <Td className="text-[var(--muted)]">{role.code}</Td>
            <Td>
              <Badge tone={role.is_active ? "success" : "neutral"}>
                {role.is_active ? "Active" : "Inactive"}
              </Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="Edit role" onClick={() => selectRole(role)}>
                  Edit
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={Boolean(selected)}
        onClose={closeModal}
        title={selected ? `${selected.name} (${selected.code})` : "Role"}
        description="Update role details and permission matrix."
        size="lg"
      >
        {selected ? (
          <div className="space-y-5">
            <form
              id="role-form"
              className="space-y-3"
              onSubmit={editForm.handleSubmit((v) => updateRole.mutate(v))}
            >
              <FormGrid>
                <TextField label="Name" {...editForm.register("name", { required: true })} />
                <SelectField label="Active" {...editForm.register("is_active")}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </SelectField>
              </FormGrid>
              <TextField label="Description" {...editForm.register("description")} />
              <Button type="submit" size="sm" disabled={updateRole.isPending}>
                {updateRole.isPending ? "Saving…" : "Save role"}
              </Button>
            </form>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">
                  Permission matrix
                </h3>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => savePermissions.mutate()}
                  disabled={savePermissions.isPending}
                >
                  {savePermissions.isPending ? "Saving…" : "Save permissions"}
                </Button>
              </div>
              <div className="max-h-[40vh] space-y-4 overflow-y-auto rounded-md border border-[var(--border)] p-3">
                {grouped.map(([module, perms]) => (
                  <div key={module}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {module}
                    </p>
                    <ul className="space-y-1">
                      {(perms ?? []).map((p) => (
                        <li key={p.id} className="flex items-center justify-between text-sm">
                          <span>
                            {p.name} <span className="text-[var(--muted)]">({p.code})</span>
                          </span>
                          <input
                            type="checkbox"
                            checked={Boolean(allowed[p.id])}
                            onChange={(e) =>
                              setAllowed((prev) => ({ ...prev, [p.id]: e.target.checked }))
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </PageShell>
  );
}
