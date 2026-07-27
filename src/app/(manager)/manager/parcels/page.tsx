"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";
import type { Parcel, ParcelStatus } from "@/types/auth";

const STATUSES: ParcelStatus[] = [
  "PENDING",
  "ASSIGNED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
  "CANCELLED",
];

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  PENDING: "neutral",
  ASSIGNED: "accent",
  IN_TRANSIT: "accent",
  OUT_FOR_DELIVERY: "accent",
  DELIVERED: "success",
  FAILED: "danger",
  RETURNED: "warning",
  CANCELLED: "danger",
};

type FormValues = {
  recipient_name: string;
  recipient_address: string;
  recipient_phone: string;
  weight_kg: string;
  delivery_charge: string;
  cod_amount: string;
  notes: string;
  customer: string;
  deliveryman: string;
};

const emptyForm: FormValues = {
  recipient_name: "",
  recipient_address: "",
  recipient_phone: "",
  weight_kg: "",
  delivery_charge: "0",
  cod_amount: "0",
  notes: "",
  customer: "",
  deliveryman: "",
};

export default function ManagerParcelsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [detailId, setDetailId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const parcelsQuery = useQuery({
    queryKey: ["manager", "parcels", search, status],
    queryFn: () =>
      managerService.listParcels({
        search: search || undefined,
        status: status || undefined,
      }),
  });

  const deliverymenQuery = useQuery({
    queryKey: ["manager", "deliverymen"],
    queryFn: () => managerService.deliverymen(),
  });

  const customersQuery = useQuery({
    queryKey: ["manager", "customers"],
    queryFn: () => managerService.listCustomers(),
  });

  const detailQuery = useQuery({
    queryKey: ["manager", "parcel", detailId],
    queryFn: () => managerService.getParcel(detailId!),
    enabled: detailId != null,
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const openCreate = () => {
    setEditingId(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (parcel: Parcel) => {
    setDetailId(null);
    setEditingId(parcel.id);
    form.reset({
      recipient_name: parcel.recipient_name,
      recipient_address: parcel.recipient_address,
      recipient_phone: parcel.recipient_phone,
      weight_kg: parcel.weight_kg || "",
      delivery_charge: parcel.delivery_charge,
      cod_amount: parcel.cod_amount,
      notes: parcel.notes,
      customer: parcel.customer ? String(parcel.customer) : "",
      deliveryman: parcel.deliveryman ? String(parcel.deliveryman) : "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    form.reset(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        recipient_name: values.recipient_name,
        recipient_address: values.recipient_address,
        recipient_phone: values.recipient_phone,
        weight_kg: values.weight_kg || null,
        delivery_charge: values.delivery_charge || "0",
        cod_amount: values.cod_amount || "0",
        notes: values.notes,
        customer: values.customer ? Number(values.customer) : null,
        deliveryman: values.deliveryman ? Number(values.deliveryman) : null,
      };
      if (editingId) return managerService.updateParcel(editingId, payload);
      return managerService.createParcel(payload);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["manager", "parcels"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      deliveryman_id,
    }: {
      id: number;
      action: "cancel" | "assign";
      deliveryman_id?: number;
    }) => {
      if (action === "cancel") return managerService.cancelParcel(id);
      return managerService.assignDeliveryman(id, deliveryman_id!);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["manager", "parcels"] });
      await qc.invalidateQueries({ queryKey: ["manager", "parcel"] });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  return (
    <PageShell
      title="Parcels"
      description="Create, track, and manage parcels for your branch."
      actions={<Button type="button" onClick={openCreate}>Create parcel</Button>}
    >
      <Toolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search parcels…"
        filters={
          <select
            className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        }
      />

      <DataTable
        columns={["Tracking", "Recipient", "Status", "Rider", ""]}
        colSpan={5}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No parcels yet."
      >
        {parcels.map((parcel) => (
          <tr key={parcel.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{parcel.tracking_number}</Td>
            <Td>{parcel.recipient_name}</Td>
            <Td>
              <Badge tone={STATUS_TONE[parcel.status] ?? "neutral"}>{parcel.status}</Badge>
            </Td>
            <Td>{parcel.deliveryman_name || "—"}</Td>
            <Td>
              <RowActions>
                <IconButton title="View" onClick={() => setDetailId(parcel.id)}>
                  View
                </IconButton>
                <IconButton title="Edit" onClick={() => openEdit(parcel)}>
                  Edit
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={detailId != null}
        onClose={() => setDetailId(null)}
        title={detailQuery.data?.tracking_number ?? "Parcel"}
        size="lg"
        footer={
          detailQuery.data ? (
            <>
              <Button type="button" variant="ghost" onClick={() => window.print()}>
                Print label
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({ id: detailQuery.data.id, action: "cancel" })
                }
              >
                Cancel parcel
              </Button>
              <Button type="button" onClick={() => openEdit(detailQuery.data)}>
                Edit
              </Button>
            </>
          ) : undefined
        }
      >
        {!detailQuery.data ? (
          <p className="text-sm text-[var(--muted)]">Loading…</p>
        ) : (
          <div className="space-y-4" id="parcel-print-area">
            <p className="text-sm text-[var(--muted)]">
              {detailQuery.data.recipient_name}
              <br />
              {detailQuery.data.recipient_address}
            </p>
            <SelectField
              label="Assign / change deliveryman"
              defaultValue=""
              onChange={(e) => {
                const id = Number(e.target.value);
                if (!id) return;
                actionMutation.mutate({
                  id: detailQuery.data.id,
                  action: "assign",
                  deliveryman_id: id,
                });
                e.target.value = "";
              }}
            >
              <option value="">Select rider…</option>
              {deliverymenQuery.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.username}
                </option>
              ))}
            </SelectField>
            <div>
              <h3 className="mb-2 font-medium">Tracking timeline</h3>
              <ul className="space-y-3">
                {detailQuery.data.events?.map((event) => (
                  <li key={event.id} className="border-l-2 border-[var(--accent)] pl-3 text-sm">
                    <p className="font-medium">{event.status}</p>
                    <p className="text-[var(--muted)]">{event.note || "—"}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? "Edit parcel" : "Create parcel"}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="parcel-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editingId ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="parcel-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
        >
          <FormGrid>
            <TextField
              label="Recipient name"
              {...form.register("recipient_name", { required: true })}
            />
            <TextField label="Recipient phone" {...form.register("recipient_phone")} />
            <TextField
              label="Recipient address"
              {...form.register("recipient_address", { required: true })}
            />
            <TextField label="Weight (kg)" {...form.register("weight_kg")} />
            <TextField label="Delivery charge" {...form.register("delivery_charge")} />
            <TextField label="COD amount" {...form.register("cod_amount")} />
            <SelectField label="Customer" {...form.register("customer")}>
              <option value="">None</option>
              {customersQuery.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.username}
                </option>
              ))}
            </SelectField>
            <SelectField label="Deliveryman" {...form.register("deliveryman")}>
              <option value="">Unassigned</option>
              {deliverymenQuery.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.username}
                </option>
              ))}
            </SelectField>
          </FormGrid>
          <TextField label="Notes" {...form.register("notes")} />
        </form>
      </Modal>
    </PageShell>
  );
}
