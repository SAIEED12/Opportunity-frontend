import { cn } from "@/lib/utils";
import { humanize } from "@/lib/format";

type StatusTone = "open" | "pending" | "closed" | "active" | "neutral";

const TONES: Record<string, StatusTone> = {
  OPEN: "open",
  ACCEPTED: "open",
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
  open: "text-ink",
  pending: "text-[#8a5a10]",
  closed: "text-crimson",
  active: "text-[#2f6b57]",
  neutral: "text-muted-foreground",
};

export function StatusStamp({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const tone = TONES[status] ?? "neutral";
  return (
    <span className={cn("stamp", CLASSES[tone], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label ?? humanize(status)}
    </span>
  );
}
