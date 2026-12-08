import { formatDateTime, humanize } from "@/lib/format";
import type { ApplicationStatusHistory } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";

export function StatusTimeline({ history }: { history: ApplicationStatusHistory[] }) {
  if (!history || history.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border bg-card/60 px-3 py-4 text-sm text-muted-foreground">
        No status changes recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l border-border pl-5">
      {history.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            aria-hidden
            className="absolute top-1 -left-[26px] size-2.5 rounded-full border-2 border-card bg-primary"
          />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={entry.toStatus} />
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatDateTime(entry.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-sm text-foreground/80">
            {entry.fromStatus
              ? `${humanize(entry.fromStatus)} → ${humanize(entry.toStatus)}`
              : `Submitted as ${humanize(entry.toStatus)}`}
          </p>
          {entry.note && <p className="text-xs text-muted-foreground">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}
