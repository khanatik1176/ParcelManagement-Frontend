"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextField } from "@/components/ui/primitives";
import { managerService, type Pickup } from "@/services/manager";

type FormValues = {
  address: string;
  scheduled_at: string;
  notes: string;
  customer: string;
  deliveryman: string;
};

const emptyForm: FormValues = {
  address: "",
  scheduled_at: "",
  notes: "",
  customer: "",
  deliveryman: "",
};

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  SCHEDULED: "neutral",
  ASSIGNED: "accent",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export default function ManagerPickupsPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<Pickup | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState("");

  const pickupsQuery = useQuery({
    queryKey: ["manager", "pickups"],
    queryFn: () => managerService.listPickups(),
  });

  const customersQuery = useQuery({
    queryKey: ["manager", "customers"],
    queryFn: () => managerService.listCustomers(),
  });

  const deliverymenQuery = useQuery({
    queryKey: ["manager", "deliverymen"],
    queryFn: () => managerService.deliverymen(),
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
      managerService.createPickup({
        address: values.address,
        scheduled_at: values.scheduled_at,
        notes: values.notes,
        customer: values.customer ? Number(values.customer) : null,
        deliveryman: values.deliveryman ? Number(values.deliveryman) : null,
        status: values.deliveryman ? "ASSIGNED" : "SCHEDULED",
      }),
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["manager", "pickups"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      deliveryman_id,
      scheduled_at,
    }: {
      id: number;
      action: "assign" | "reschedule" | "complete";
      deliveryman_id?: number;
      scheduled_at?: string;
    }) => {
      if (action === "assign") return managerService.assignPickup(id, deliveryman_id!);
      if (action === "reschedule") {
        return managerService.reschedulePickup(id, scheduled_at!);
      }
      return managerService.updatePickup(id, { status: "COMPLETED" });
    },
    onSuccess: async () => {
      setRescheduleTarget(null);
      setRescheduleAt("");
      await qc.invalidateQueries({ queryKey: ["manager", "pickups"] });
    },
  });

  const pickups = pickupsQuery.data ?? [];

  return (
    <PageShell
      title="Pickup Management"
      description="Schedule, assign, and track branch pickup requests."
      actions={<Button type="button" onClick={openCreate}>Schedule pickup</Button>}
    >
      <DataTable
        columns={["When", "Address", "Status", ""]}
        colSpan={4}
        loading={pickupsQuery.isLoading}
        isEmpty={!pickups.length}
        empty="No pickups yet."
      >
        {pickups.map((pickup) => (
          <tr key={pickup.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>{new Date(pickup.scheduled_at).toLocaleString()}</Td>
            <Td>
              <p>{pickup.address}</p>
              <p className="text-xs text-[var(--muted)]">
                {pickup.deliveryman_name || "Unassigned"}
              </p>
            </Td>
            <Td>
              <Badge tone={STATUS_TONE[pickup.status] ?? "neutral"}>{pickup.status}</Badge>
            </Td>
            <Td>
              <RowActions>
                <select
                  className="h-8 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs outline-none focus:border-[var(--accent)]"
                  defaultValue=""
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (!id) return;
                    actionMutation.mutate({ id: pickup.id, action: "assign", deliveryman_id: id });
                    e.target.value = "";
                  }}
                >
                  <option value="">Assign…</option>
                  {deliverymenQuery.data?.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.username}
                    </option>
                  ))}
                </select>
                <IconButton
                  title="Reschedule"
                  onClick={() => {
                    setRescheduleTarget(pickup);
                    setRescheduleAt(pickup.scheduled_at.slice(0, 16));
                  }}
                >
                  Reschedule
                </IconButton>
                <IconButton
                  title="Complete"
                  onClick={() => actionMutation.mutate({ id: pickup.id, action: "complete" })}
                >
                  Complete
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Schedule pickup"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="pickup-form" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Scheduling…" : "Schedule"}
            </Button>
          </>
        }
      >
        <form
          id="pickup-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}
        >
          <FormGrid>
            <TextField label="Address" {...form.register("address", { required: true })} />
            <TextField
              label="Scheduled at"
              type="datetime-local"
              {...form.register("scheduled_at", { required: true })}
            />
            <SelectField label="Customer" {...form.register("customer")}>
              <option value="">Optional</option>
              {customersQuery.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.username}
                </option>
              ))}
            </SelectField>
            <SelectField label="Assign deliveryman" {...form.register("deliveryman")}>
              <option value="">Later</option>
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

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => {
          setRescheduleTarget(null);
          setRescheduleAt("");
        }}
        title="Reschedule pickup"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setRescheduleTarget(null);
                setRescheduleAt("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!rescheduleAt || actionMutation.isPending}
              onClick={() => {
                if (rescheduleTarget) {
                  actionMutation.mutate({
                    id: rescheduleTarget.id,
                    action: "reschedule",
                    scheduled_at: rescheduleAt,
                  });
                }
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <TextField
          label="New schedule"
          type="datetime-local"
          value={rescheduleAt}
          onChange={(e) => setRescheduleAt(e.target.value)}
        />
      </Modal>
    </PageShell>
  );
}
