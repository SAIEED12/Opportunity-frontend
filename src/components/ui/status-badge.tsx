import { BadgeCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { humanize } from "@/lib/format";

type StatusTone = "open" | "pending" | "active" | "closed" | "neutral";

const TONES: Record<string, StatusTone> = {
  OPEN: "open",
  ACCEPTED: "open",
  APPROVED: "open",
  COMPLETED: "open",
  DONE: "open",
  VERIFIED: "open",
  PENDING: "pending",
  SUBMITTED: "pending",
  REVIEWING: "pending",
  DRAFT: "pending",
  IN_PROGRESS: "active",
  ACTIVE: "active",
  CLOSED: "closed",
  REJECTED: "closed",
  DECLINED: "closed",
  WITHDRAWN: "closed",
  CANCELLED: "closed",
};

const CLASSES: Record<StatusTone, string> = {
  open: "border-moss/40 bg-moss/10 text-ink",
  pending: "border-marigold/50 bg-marigold/15 text-pending",
  active: "border-active/30 bg-active/10 text-active",
  closed: "border-crimson/30 bg-crimson/10 text-crimson",
  neutral: "border-border bg-muted/70 text-muted-foreground",
};

/**
 * Status pill: a 24px rounded badge with a leading dot (or a check for
 * verified records). Replaces the rotated rubber-stamp marking.
 */
export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const tone = TONES[status] ?? "neutral";
  const verified = status === "VERIFIED";

  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium tracking-wide whitespace-nowrap uppercase",
        CLASSES[tone],
        className,
      )}
    >
      {verified ? (
        <BadgeCheck className="size-3.5" aria-hidden />
      ) : (
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
      )}
      {label ?? humanize(status)}
    </span>
  );
}
