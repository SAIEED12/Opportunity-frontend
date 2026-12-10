import { Briefcase, FileText, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ConversationContextType } from "@/lib/types";

const CONTEXTS = {
  APPLICATION: { label: "Application", icon: FileText },
  PROPOSAL: { label: "Proposal", icon: Briefcase },
  ENGAGEMENT: { label: "Engagement", icon: Users },
} as const;

export function ContextChip({
  type,
  className,
}: {
  type: ConversationContextType;
  className?: string;
}) {
  const { label, icon: Icon } = CONTEXTS[type];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-[10px] tracking-wide text-muted-foreground uppercase",
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  );
}
