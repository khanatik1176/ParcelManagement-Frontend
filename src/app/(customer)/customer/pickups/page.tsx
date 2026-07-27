"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, TextField } from "@/components/ui/primitives";
import { customerService, type Pickup } from "@/services/customer";

type FormValues = { address: string; scheduled_at: string; notes: string };

const emptyForm: FormValues = { address: "", scheduled_at: "", notes: "" };

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  SCHEDULED: "neutral",
  ASSIGNED: "accent",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export default function CustomerPickupsPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<Pickup | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState("");

  const pickupsQuery = useQuery({
    queryKey: ["customer", "pickups"],
    queryFn: () => customerService.listPickups(),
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
    mutationFn: (values: FormValues) => customerService.createPickup(values),
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["customer", "pickups"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      scheduled_at,
    }: {
      id: number;
      action: "cancel" | "reschedule";
      scheduled_at?: string;
    }) => {
      if (action === "cancel") return customerService.cancelPickup(id);
      return customerService.reschedulePickup(id, scheduled_at!);
    },
    onSuccess: async () => {
      setRescheduleTarget(null);
      setRescheduleAt("");
      await qc.invalidateQueries({ queryKey: ["customer", "pickups"] });
    },
  });

  const pickups = pickupsQuery.data ?? [];

  return (
    <PageShell
      title="Pickup Requests"
      description="Schedule and manage pickup requests for your parcels."
      actions={<Button type="button" onClick={openCreate}>Request pickup</Button>}
    >
      <DataTable
        columns={["When", "Address", "Status", ""]}
        colSpan={4}
        loading={pickupsQuery.isLoading}
        isEmpty={!pickups.length}
        empty="No pickups yet."
      >
        {pickups.map((p) => (
          <tr key={p.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{new Date(p.scheduled_at).toLocaleString()}</Td>
            <Td>{p.address}</Td>
            <Td>
              <Badge tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton
                  title="Reschedule"
                  onClick={() => {
                    setRescheduleTarget(p);
                    setRescheduleAt(p.scheduled_at.slice(0, 16));
                  }}
                >
                  Reschedule
                </IconButton>
                <IconButton
                  danger
                  title="Cancel"
                  onClick={() => actionMutation.mutate({ id: p.id, action: "cancel" })}
                >
                  Cancel
                </IconButton>
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Request pickup"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="pickup-form" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Submitting…" : "Submit request"}
            </Button>
          </>
        }
      >
        <form
          id="pickup-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
        >
          <FormGrid>
            <TextField label="Pickup address" {...form.register("address", { required: true })} />
            <TextField
              label="Scheduled at"
              type="datetime-local"
              {...form.register("scheduled_at", { required: true })}
            />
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
