"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, PageShell, TextAreaField, TextField } from "@/components/ui/primitives";
import { customerService } from "@/services/customer";

type FormValues = { subject: string; message: string };

const emptyForm: FormValues = { subject: "", message: "" };

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  OPEN: "warning",
  RESOLVED: "success",
  CLOSED: "neutral",
};

export default function CustomerSupportPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const ticketsQuery = useQuery({
    queryKey: ["customer", "support"],
    queryFn: () => customerService.listSupport(),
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
    mutationFn: (v: FormValues) => customerService.createSupport(v),
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["customer", "support"] });
    },
  });

  const tickets = ticketsQuery.data ?? [];

  return (
    <PageShell
      title="Support"
      description="Open and track support tickets for order issues."
      actions={<Button type="button" onClick={openCreate}>Open ticket</Button>}
    >
      <DataTable
        columns={["Subject", "Message", "Status"]}
        colSpan={3}
        loading={ticketsQuery.isLoading}
        isEmpty={!tickets.length}
        empty="No tickets yet."
      >
        {tickets.map((t) => (
          <tr key={t.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td className="font-medium">{t.subject}</Td>
            <Td className="text-[var(--muted)]">{t.message}</Td>
            <Td>
              <Badge tone={STATUS_TONE[t.status] ?? "neutral"}>{t.status}</Badge>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Open ticket"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="support-form" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Submitting…" : "Submit ticket"}
            </Button>
          </>
        }
      >
        <form
          id="support-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
        >
          <TextField label="Subject" {...form.register("subject", { required: true })} />
          <TextAreaField label="Message" {...form.register("message", { required: true })} />
          <p className="text-xs text-[var(--muted)]">
            Live chat and call support can be integrated here.
          </p>
        </form>
      </Modal>
    </PageShell>
  );
}
