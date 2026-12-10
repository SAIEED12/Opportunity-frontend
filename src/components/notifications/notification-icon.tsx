import {
  Bell,
  Briefcase,
  CheckCircle2,
  FileText,
  MessageCircle,
  Star,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { AppNotification } from "@/lib/types";

const ICONS = {
  NEW_MESSAGE: { icon: MessageCircle, tone: "bg-primary/10 text-primary" },
  APPLICATION_SUBMITTED: { icon: FileText, tone: "bg-marigold/25 text-ink" },
  APPLICATION_STATUS_CHANGED: { icon: Briefcase, tone: "bg-marigold/25 text-ink" },
  PROPOSAL_SUBMITTED: { icon: FileText, tone: "bg-marigold/25 text-ink" },
  PROPOSAL_STATUS_CHANGED: { icon: Briefcase, tone: "bg-marigold/25 text-ink" },
  ENGAGEMENT_CREATED: { icon: Users, tone: "bg-secondary text-secondary-foreground" },
  MILESTONE_UPDATED: { icon: CheckCircle2, tone: "bg-secondary text-secondary-foreground" },
  ENGAGEMENT_COMPLETED: { icon: CheckCircle2, tone: "bg-secondary text-secondary-foreground" },
  REVIEW_RECEIVED: { icon: Star, tone: "bg-marigold/25 text-ink" },
  SYSTEM: { icon: Bell, tone: "bg-muted text-muted-foreground" },
} as const;

export function NotificationIcon({
  type,
  unread,
  compact = false,
}: {
  type: AppNotification["type"];
  unread: boolean;
  compact?: boolean;
}) {
  const { icon: Icon, tone } = ICONS[type] ?? ICONS.SYSTEM;

  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center rounded-[6px]",
        compact ? "size-8" : "size-10",
        tone,
      )}
    >
      <Icon className={compact ? "size-4" : "size-[18px]"} strokeWidth={1.75} />
      {unread && (
        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-marigold ring-2 ring-card" />
      )}
    </span>
  );
}
