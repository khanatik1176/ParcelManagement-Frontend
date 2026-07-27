"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";
import { demoAccounts } from "@/lib/demo-accounts";

export function DemoCredentialsButton({
  onFill,
}: {
  onFill?: (username: string, password: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Demo login credentials"
        aria-label="Show demo login credentials"
        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow)] transition hover:bg-[var(--accent-soft)]"
      >
        <KeyRound className="h-4 w-4" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Demo credentials"
        description="Testing phase only — pick any account to sign in quickly."
        size="lg"
        footer={
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--surface-muted)] text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Username</th>
                <th className="px-3 py-2">Password</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {demoAccounts.map((acc) => (
                <tr key={acc.username} className="align-top">
                  <td className="px-3 py-2.5">
                    <p className="font-medium">{acc.role}</p>
                    <p className="text-xs text-[var(--muted)]">{acc.note}</p>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">{acc.username}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">{acc.password}</td>
                  <td className="px-3 py-2.5 text-right">
                    {onFill ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          onFill(acc.username, acc.password);
                          setOpen(false);
                        }}
                      >
                        Use
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}
