"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextAreaField, TextField } from "@/components/ui/primitives";
import { customerService } from "@/services/admin";
import { notificationAdminService } from "@/services/platform";
import type { NotificationTemplate } from "@/types/platform";

type FormValues = {
  name: string;
  event_key: string;
  channel: NotificationTemplate["channel"];
  subject: string;
  body: string;
  is_active: string;
};

const emptyForm: FormValues = {
  name: "",
  event_key: "PARCEL_STATUS_CHANGED",
  channel: "IN_APP",
  subject: "",
  body: "",
  is_active: "true",
};

export default function NotificationsAdminPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NotificationTemplate | null>(null);
  const [sendModal, setSendModal] = useState(false);

  const listQuery = useQuery({
    queryKey: ["platform", "notification-templates"],
    queryFn: () => notificationAdminService.list(),
  });
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: () => customerService.list(),
  });

  const form = useForm<FormValues>({ defaultValues: emptyForm });

  const sendForm = useForm<{ user_id: string; event_key: string }>({
    defaultValues: { user_id: "", event_key: "PARCEL_STATUS_CHANGED" },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (tpl: NotificationTemplate) => {
    setEditing(tpl);
    form.reset({
      name: tpl.name,
      event_key: tpl.event_key,
      channel: tpl.channel,
      subject: tpl.subject,
      body: tpl.body,
      is_active: tpl.is_active ? "true" : "false",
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
        name: values.name,
        event_key: values.event_key,
        channel: values.channel,
        subject: values.subject,
        body: values.body,
        is_active: values.is_active === "true",
      };
      if (editing) return notificationAdminService.update(editing.id, payload);
      return notificationAdminService.create(payload);
    },
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["platform", "notification-templates"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => notificationAdminService.remove(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await qc.invalidateQueries({ queryKey: ["platform", "notification-templates"] });
    },
  });

  const sendMutation = useMutation({
    mutationFn: (values: { user_id: string; event_key: string }) =>
      notificationAdminService.send({
        user_id: Number(values.user_id),
        event_key: values.event_key,
        context: {
          tracking_number: "TEST123",
          status: "IN_TRANSIT",
          old_status: "ASSIGNED",
          recipient_name: "Test Recipient",
        },
      }),
    onSuccess: () => {
      setSendModal(false);
      sendForm.reset();
    },
  });

  const templates = listQuery.data ?? [];

  return (
    <PageShell
      title="Notification Management"
      description="Manage templates and send test notifications."
      actions={
        <>
          <Button type="button" variant="ghost" onClick={() => setSendModal(true)}>
            Send test
          </Button>
          <Button type="button" onClick={openCreate}>
            Add template
          </Button>
        </>
      }
    >
      <DataTable
        columns={["Name", "Event", "Channel", "Active", ""]}
        colSpan={5}
        loading={listQuery.isLoading}
        isEmpty={!templates.length}
        empty="No notification templates yet."
      >
        {templates.map((tpl) => (
          <tr key={tpl.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>{tpl.name}</Td>
            <Td>{tpl.event_key}</Td>
            <Td>{tpl.channel}</Td>
            <Td>
              <Badge tone={tpl.is_active ? "success" : "neutral"}>
                {tpl.is_active ? "Yes" : "No"}
              </Badge>
            </Td>
            <Td>
              <RowActions>
                <IconButton title="Edit" onClick={() => openEdit(tpl)}>
                  Edit
                </IconButton>
                <IconButton danger title="Delete" onClick={() => setDeleteTarget(tpl)}>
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
        title={editing ? `Edit ${editing.name}` : "New template"}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="notification-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editing ? "Save changes" : "Create"}
            </Button>
          </>
        }
      >
        <form
          id="notification-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))}
        >
          <FormGrid>
            <TextField label="Name" {...form.register("name", { required: true })} />
            <TextField label="Event key" {...form.register("event_key", { required: true })} />
            <SelectField label="Channel" {...form.register("channel")}>
              {["IN_APP", "SMS", "EMAIL", "PUSH", "WHATSAPP"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectField>
            <SelectField label="Active" {...form.register("is_active")}>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </SelectField>
          </FormGrid>
          <TextField label="Subject" {...form.register("subject")} />
          <TextAreaField label="Body" {...form.register("body", { required: true })} />
          <p className="text-xs text-[var(--muted)]">
            Use placeholders like {"{{tracking_number}}"}, {"{{status}}"}.
          </p>
        </form>
      </Modal>

      <Modal
        open={sendModal}
        onClose={() => setSendModal(false)}
        title="Send test notification"
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setSendModal(false)}>
              Cancel
            </Button>
            <Button type="submit" form="send-test-form" disabled={sendMutation.isPending}>
              {sendMutation.isPending ? "Sending…" : "Send"}
            </Button>
          </>
        }
      >
        <form
          id="send-test-form"
          className="space-y-3"
          onSubmit={sendForm.handleSubmit((v) => sendMutation.mutate(v))}
        >
          <SelectField label="Customer" {...sendForm.register("user_id", { required: true })}>
            <option value="">Select…</option>
            {(customersQuery.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.username}
              </option>
            ))}
          </SelectField>
          <TextField label="Event key" {...sendForm.register("event_key", { required: true })} />
          {sendMutation.isSuccess ? (
            <p className="text-xs text-[var(--success)]">Notification sent.</p>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete template?"
        description={`Delete "${deleteTarget?.name}"? This action cannot be undone.`}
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
