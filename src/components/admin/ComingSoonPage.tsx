import { PageShell } from "@/components/ui/primitives";

export function ComingSoonPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <PageShell title={title}>
      <div className="rounded border border-dashed border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Coming next
        </p>
        <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
      </div>
    </PageShell>
  );
}
