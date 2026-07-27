"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge, DataTable, IconButton, RowActions, Td } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Button, FormGrid, PageShell, SelectField, TextAreaField, TextField } from "@/components/ui/primitives";
import { managerService, type Complaint } from "@/services/manager";

type FormValues = {
  complaint_type: "DELIVERY" | "CUSTOMER";
  subject: string;
  description: string;
  customer: string;
  parcel: string;
};

const emptyForm: FormValues = {
  complaint_type: "CUSTOMER",
  subject: "",
  description: "",
  customer: "",
  parcel: "",
};

const STATUS_TONE: Record<string, "neutral" | "success" | "danger" | "accent" | "warning"> = {
  OPEN: "warning",
  RESOLVED: "success",
  CLOSED: "neutral",
};

export default function ManagerComplaintsPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [resolveTarget, setResolveTarget] = useState<Complaint | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");

  const complaintsQuery = useQuery({
    queryKey: ["manager", "complaints"],
    queryFn: () => managerService.listComplaints(),
  });

  const customersQuery = useQuery({
    queryKey: ["manager", "customers"],
    queryFn: () => managerService.listCustomers(),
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
      managerService.createComplaint({
        complaint_type: values.complaint_type,
        subject: values.subject,
        description: values.description,
        customer: values.customer ? Number(values.customer) : null,
        parcel: values.parcel ? Number(values.parcel) : null,
      }),
    onSuccess: async () => {
      closeModal();
      await qc.invalidateQueries({ queryKey: ["manager", "complaints"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      note,
    }: {
      id: number;
      action: "resolve" | "close";
      note?: string;
    }) => {
      if (action === "close") return managerService.closeComplaint(id);
      return managerService.resolveComplaint(id, note ?? "");
    },
    onSuccess: async () => {
      setResolveTarget(null);
      setResolutionNote("");
      await qc.invalidateQueries({ queryKey: ["manager", "complaints"] });
    },
  });

  const complaints = complaintsQuery.data ?? [];

  return (
    <PageShell
      title="Complaint Management"
      description="Receive, resolve, and close delivery or customer complaints."
      actions={<Button type="button" onClick={openCreate}>Receive complaint</Button>}
    >
      <DataTable
        columns={["Subject", "Type", "Status", ""]}
        colSpan={4}
        loading={complaintsQuery.isLoading}
        isEmpty={!complaints.length}
        empty="No complaints yet."
      >
        {complaints.map((complaint) => (
          <tr key={complaint.id} className="transition hover:bg-[var(--surface-muted)]/60">
            <Td>
              <p className="font-medium">{complaint.subject}</p>
              <p className="text-xs text-[var(--muted)]">{complaint.description}</p>
            </Td>
            <Td>{complaint.complaint_type}</Td>
            <Td>
              <Badge tone={STATUS_TONE[complaint.status] ?? "neutral"}>{complaint.status}</Badge>
            </Td>
            <Td>
              <RowActions>
                {complaint.status === "OPEN" ? (
                  <>
                    <IconButton title="Resolve" onClick={() => setResolveTarget(complaint)}>
                      Resolve
                    </IconButton>
                    <IconButton
                      title="Close"
                      onClick={() => actionMutation.mutate({ id: complaint.id, action: "close" })}
                    >
                      Close
                    </IconButton>
                  </>
                ) : null}
              </RowActions>
            </Td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Receive complaint"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" form="complaint-form" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Submitting…" : "Submit"}
            </Button>
          </>
        }
      >
        <form
          id="complaint-form"
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}
        >
          <FormGrid>
            <SelectField label="Type" {...form.register("complaint_type")}>
              <option value="DELIVERY">Delivery complaint</option>
              <option value="CUSTOMER">Customer complaint</option>
            </SelectField>
            <TextField label="Subject" {...form.register("subject", { required: true })} />
            <SelectField label="Customer" {...form.register("customer")}>
              <option value="">Optional</option>
              {customersQuery.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.username}
                </option>
              ))}
            </SelectField>
            <SelectField label="Parcel" {...form.register("parcel")}>
              <option value="">Optional</option>
              {parcelsQuery.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.tracking_number}
                </option>
              ))}
            </SelectField>
          </FormGrid>
          <TextAreaField
            label="Description"
            {...form.register("description", { required: true })}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(resolveTarget)}
        onClose={() => {
          setResolveTarget(null);
          setResolutionNote("");
        }}
        title="Resolve complaint"
        description={resolveTarget?.subject}
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setResolveTarget(null);
                setResolutionNote("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={actionMutation.isPending}
              onClick={() => {
                if (resolveTarget) {
                  actionMutation.mutate({
                    id: resolveTarget.id,
                    action: "resolve",
                    note: resolutionNote,
                  });
                }
              }}
            >
              {actionMutation.isPending ? "Saving…" : "Resolve"}
            </Button>
          </>
        }
      >
        <TextAreaField
          label="Resolution note"
          value={resolutionNote}
          onChange={(e) => setResolutionNote(e.target.value)}
        />
      </Modal>
    </PageShell>
  );
}
