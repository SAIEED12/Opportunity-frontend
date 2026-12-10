"use client";

import { useActionState } from "react";
import { ChevronRight, LoaderCircle } from "lucide-react";

import { openNotificationAction } from "@/lib/actions/notifications";
import { emptyFormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/lib/types";
import { NotificationIcon } from "@/components/notifications/notification-icon";

export function NotificationRow({
  notification,
  timeLabel,
  compact = false,
}: {
  notification: AppNotification;
  /** Precomputed on the server so SSR and hydration always agree. */
  timeLabel: string;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    openNotificationAction.bind(null, notification),
    emptyFormState,
  );
  const unread = !notification.isRead;
  const linked = Boolean(notification.referenceId);

  return (
    <form action={formAction} className="w-full">
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className={cn(
          "group flex w-full items-start gap-3 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset focus-visible:outline-none",
          compact ? "px-3 py-2.5" : "px-4 py-4 sm:px-5",
          unread ? "bg-accent/30 hover:bg-accent/45" : "bg-card hover:bg-muted/60",
          pending && "cursor-progress opacity-70",
        )}
      >
        <NotificationIcon type={notification.type} unread={unread} compact={compact} />

        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span
              className={cn(
                "min-w-0 font-medium text-ink",
                compact ? "line-clamp-2 text-sm" : "text-[15px]",
              )}
            >
              {unread && <span className="sr-only">Unread. </span>}
              {notification.title}
            </span>
            <time
              dateTime={notification.createdAt}
              className="shrink-0 font-mono text-[10px] text-muted-foreground"
            >
              {timeLabel}
            </time>
          </span>
          <span
            className={cn(
              "mt-0.5 line-clamp-2 leading-relaxed text-muted-foreground",
              compact ? "text-xs" : "text-sm",
            )}
          >
            {notification.body}
          </span>
        </span>

        <span
          aria-hidden
          className={cn(
            "mt-0.5 shrink-0 text-muted-foreground",
            !linked && !pending && "hidden",
          )}
        >
          {pending ? (
            <LoaderCircle className={cn(compact ? "size-3.5" : "size-4", "animate-spin")} />
          ) : (
            <ChevronRight className={compact ? "size-3.5" : "size-4"} />
          )}
        </span>
      </button>

      {state.error && (
        <p role="alert" className="px-4 pb-2 text-xs font-medium text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
