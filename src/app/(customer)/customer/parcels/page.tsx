"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td, Toolbar } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { customerService } from "@/services/customer";
import type { Parcel } from "@/types/auth";

type FormValues = {
  recipient_name: string;
  recipient_phone: string;
  recipient_alt_phone: string;
  recipient_address: string;
  recipient_area: string;
  recipient_landmark: string;
  weight_kg: string;
  product_type: string;
  description: string;
  declared_value: string;
  cod_amount: string;
  delivery_instruction: string;
  notes: string;
};

const emptyForm: FormValues = {
  recipient_name: "",
  recipient_phone: "",
  recipient_alt_phone: "",
  recipient_address: "",
  recipient_area: "",
  recipient_landmark: "",
  weight_kg: "",
  product_type: "",
  description: "",
  declared_value: "0",
  cod_amount: "0",
  delivery_instruction: "",
  notes: "",
};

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

export default function CustomerParcelsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [detailId, setDetailId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const parcelsQuery = useQuery({
    queryKey: ["customer", "parcels", search],
    queryFn: () => customerService.listParcels({ search: search || undefined }),
  });

  const detailQuery = useQuery({
    queryKey: ["customer", "parcel", detailId],
    queryFn: () => customerService.getParcel(detailId!),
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
      recipient_phone: parcel.recipient_phone,
      recipient_alt_phone: parcel.recipient_alt_phone ?? "",
      recipient_address: parcel.recipient_address,
      recipient_area: parcel.recipient_area ?? "",
      recipient_landmark: parcel.recipient_landmark ?? "",
      weight_kg: parcel.weight_kg || "",
      product_type: parcel.product_type ?? "",
      description: parcel.description ?? "",
      declared_value: parcel.declared_value ?? "0",
      cod_amount: parcel.cod_amount,
      delivery_instruction: parcel.delivery_instruction ?? "",
      notes: parcel.notes,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    form.reset(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = { ...values, weight_kg: values.weight_kg || null };
      if (editingId) return customerService.updateParcel(editingId, payload);
      return customerService.createParcel(payload);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["customer", "parcels"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({ id, action }: { id: number; action: "cancel" | "duplicate" }) => {
      if (action === "cancel") return customerService.cancelParcel(id);
      return customerService.duplicateParcel(id);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["customer", "parcels"] });
    },
  });

  const parcels = parcelsQuery.data ?? [];

  return (
    <PageShell
      title="My Parcels"
      description="Create and track parcels you've booked for delivery."
      actions={<Button type="button" onClick={openCreate}>Create parcel</Button>}
    >
      <Toolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search parcels…" />

      <DataTable
        columns={["Tracking", "Receiver", "Status", ""]}
        colSpan={4}
        loading={parcelsQuery.isLoading}
        isEmpty={!parcels.length}
        empty="No parcels yet."
      >
        {parcels.map((p) => (
          <tr key={p.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{p.tracking_number}</Td>
            <Td>{p.recipient_name}</Td>
            <Td>
              <Badge tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="View" onClick={() => setDetailId(p.id)}>
                  View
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
                  actionMutation.mutate({ id: detailQuery.data.id, action: "duplicate" })
                }
              >
                Duplicate
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  actionMutation.mutate({ id: detailQuery.data.id, action: "cancel" })
                }
              >
                Cancel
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
          <div className="space-y-3">
            <h3 className="font-medium">Timeline</h3>
            <ul className="space-y-2 text-sm">
              {detailQuery.data.events?.map((e) => (
                <li key={e.id} className="border-l-2 border-[var(--accent)] pl-3">
                  <p className="font-medium">{e.status}</p>
                  <p className="text-[var(--muted)]">{e.note}</p>
                </li>
              ))}
            </ul>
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
            <Button type="submit" form="customer-parcel-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editingId ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="customer-parcel-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <FormGrid>
            <TextField label="Receiver name" {...form.register("recipient_name", { required: true })} />
            <TextField label="Phone" {...form.register("recipient_phone")} />
            <TextField label="Alt phone" {...form.register("recipient_alt_phone")} />
            <TextField label="Area" {...form.register("recipient_area")} />
            <TextField label="Landmark" {...form.register("recipient_landmark")} />
            <TextField label="Weight (kg)" {...form.register("weight_kg")} />
            <TextField label="Product type" {...form.register("product_type")} />
            <TextField label="Declared value" {...form.register("declared_value")} />
            <TextField label="COD amount" {...form.register("cod_amount")} />
            <TextField label="Delivery instruction" {...form.register("delivery_instruction")} />
          </FormGrid>
          <TextField label="Address" {...form.register("recipient_address", { required: true })} />
          <TextField label="Description" {...form.register("description")} />
        </form>
      </Modal>
    </PageShell>
  );
}
