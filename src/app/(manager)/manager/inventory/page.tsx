"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { managerService } from "@/services/manager";

type FormValues = {
  parcel: string;
  rack: string;
  warehouse_location: string;
  direction: "INCOMING" | "OUTGOING" | "STORED";
  notes: string;
};

const emptyForm: FormValues = {
  parcel: "",
  rack: "",
  warehouse_location: "",
  direction: "STORED",
  notes: "",
};

export default function ManagerInventoryPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const inventoryQuery = useQuery({
    queryKey: ["manager", "inventory"],
    queryFn: () => managerService.listInventory(),
  });

  const parcelsQuery = useQuery({
    queryKey: ["manager", "parcels"],
    queryFn: () => managerService.listParcels(),
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const openCreate = () => {
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    form.reset(emptyForm);
  };

  const createMutation = useMutation({
    mutationFn: (values: FormValues) =>
      managerService.createInventory({
        parcel: Number(values.parcel),
        rack: values.rack,
        warehouse_location: values.warehouse_location,
        direction: values.direction,
        notes: values.notes,
      }),
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["manager", "inventory"] });
    },
  });

  const items = inventoryQuery.data ?? [];

  return (
    <PageShell
      title="Inventory"
      description="Track parcel warehouse locations and movement."
      actions={<Button type="button" onClick={openCreate}>Add location</Button>}
    >
      <DataTable
        columns={["Parcel", "Rack", "Location", "Direction"]}
        colSpan={4}
        loading={inventoryQuery.isLoading}
        isEmpty={!items.length}
        empty="No inventory records yet."
      >
        {items.map((item) => (
          <tr key={item.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{item.tracking_number}</Td>
            <Td>{item.rack || "—"}</Td>
            <Td>{item.warehouse_location || "—"}</Td>
            <Td>
              <Badge tone="neutral">{item.direction}</Badge>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Add inventory location"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="inventory-form" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <form
          id="inventory-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}
        >
          <FormGrid>
            <SelectField label="Parcel" {...form.register("parcel", { required: true })}>
              <option value="">Select…</option>
              {parcelsQuery.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.tracking_number}
                </option>
              ))}
            </SelectField>
            <SelectField label="Direction" {...form.register("direction")}>
              <option value="INCOMING">Incoming</option>
              <option value="OUTGOING">Outgoing</option>
              <option value="STORED">Stored</option>
            </SelectField>
            <TextField label="Storage rack" {...form.register("rack")} />
            <TextField label="Warehouse location" {...form.register("warehouse_location")} />
          </FormGrid>
          <TextField label="Notes" {...form.register("notes")} />
        </form>
      </Modal>
    </PageShell>
  );
}
