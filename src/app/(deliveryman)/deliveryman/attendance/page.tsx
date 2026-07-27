"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, PageShell } from "@/components/ui/primitives";
import { deliverymanService } from "@/services/deliveryman";

export default function DeliverymanAttendancePage() {
  const qc = useQueryClient();
  const attendanceQuery = useQuery({
    queryKey: ["deliveryman", "attendance"],
    queryFn: () => deliverymanService.attendance(),
  });

  const checkMutation = useMutation({
    mutationFn: (action: "check_in" | "check_out") => {
      const coords = navigator.geolocation
        ? undefined
        : undefined;
      void coords;
      if (action === "check_in") return deliverymanService.checkIn();
      return deliverymanService.checkOut();
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["deliveryman", "attendance"] });
    },
  });

  return (
    <PageShell title="Attendance">
      <div className="mb-6 flex gap-3">
        <Button type="button" onClick={() => checkMutation.mutate("check_in")}>
          Check in
        </Button>
        <Button type="button" variant="ghost" onClick={() => checkMutation.mutate("check_out")}>
          Check out
        </Button>
      </div>
      <ul className="divide-y divide-[var(--border)] rounded border border-[var(--border)] bg-[var(--surface)] text-sm">
        {(attendanceQuery.data as Array<{ id: number; check_in: string; check_out: string | null }>)?.map(
          (row) => (
            <li key={row.id} className="flex justify-between px-5 py-3">
              <span>In: {new Date(row.check_in).toLocaleString()}</span>
              <span>
                Out: {row.check_out ? new Date(row.check_out).toLocaleString() : "Active"}
              </span>
            </li>
          ),
        )}
        {!attendanceQuery.data?.length ? (
          <li className="px-5 py-6 text-[var(--muted)]">No attendance records yet.</li>
        ) : null}
      </ul>
    </PageShell>
  );
}
