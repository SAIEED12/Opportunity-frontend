"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";

import { markAllNotificationsReadAction } from "@/lib/actions/notifications";
import { emptyFormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

export function MarkAllRead({
  variant = "page",
  className,
}: {
  variant?: "page" | "panel";
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(
    markAllNotificationsReadAction,
    emptyFormState,
  );

  return (
    <form action={formAction} className={cn("inline-flex flex-col gap-1", className)}>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className={cn(
          "inline-flex items-center gap-1.5 font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-60",
          variant === "page"
            ? "h-9 rounded-md border border-border bg-card px-3 text-xs text-foreground hover:bg-muted"
            : "text-xs text-ink underline decoration-border underline-offset-4 hover:decoration-ink",
        )}
      >
        <Check className={cn(variant === "page" ? "size-3.5" : "size-3")} aria-hidden />
        {pending ? "Marking…" : "Mark all read"}
      </button>
      {state.error && (
        <span role="alert" className="text-xs font-medium text-destructive">
          {state.error}
        </span>
      )}
    </form>
  );
}
