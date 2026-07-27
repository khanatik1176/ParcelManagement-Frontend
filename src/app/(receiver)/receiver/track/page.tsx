"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button, PageShell, TextField } from "@/components/ui/primitives";
import { receiverService } from "@/services/receiver";
import type { Parcel } from "@/types/auth";

export default function ReceiverTrackPage() {
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const form = useForm({ defaultValues: { tracking_number: "" } });

  const trackMutation = useMutation({
    mutationFn: (tracking_number: string) => receiverService.track(tracking_number),
    onSuccess: (data) => setParcel(data),
    onError: () => setParcel(null),
  });

  return (
    <PageShell title="Track Parcel">
      <form
        className="mb-6 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={form.handleSubmit((v) => trackMutation.mutate(v.tracking_number))}
      >
        <TextField
          label="Tracking number"
          className="sm:flex-1"
          {...form.register("tracking_number", { required: true })}
        />
        <Button type="submit" disabled={trackMutation.isPending}>
          {trackMutation.isPending ? "Tracking…" : "Track"}
        </Button>
      </form>

      {trackMutation.isError ? (
        <p className="text-sm text-[var(--danger)]">Parcel not found.</p>
      ) : null}

      {parcel ? (
        <div className="max-w-2xl rounded border border-[var(--border)] bg-[var(--surface)] p-3">
          <h2 className="font-[family-name:var(--font-display)] text-2xl">
            {parcel.tracking_number}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {parcel.recipient_name} · {parcel.status}
          </p>
          <p className="mt-1 text-sm">{parcel.recipient_address}</p>
          <h3 className="mb-2 mt-6 font-medium">Timeline</h3>
          <ul className="space-y-3 text-sm">
            {parcel.events?.map((e) => (
              <li key={e.id} className="border-l-2 border-[var(--accent)] pl-3">
                <p className="font-medium">{e.status}</p>
                <p className="text-[var(--muted)]">{e.note}</p>
                <p className="text-xs text-[var(--muted)]">
                  {new Date(e.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </PageShell>
  );
}
