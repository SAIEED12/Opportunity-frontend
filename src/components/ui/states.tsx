import type { ReactNode } from "react";
import { CircleDashed } from "lucide-react";

import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card/60 px-6 py-14 text-center shadow-soft",
        className,
      )}
    >
      <span
        aria-hidden
        className="mb-1 grid size-10 place-items-center rounded-full bg-accent text-accent-foreground"
      >
        <CircleDashed className="size-5" strokeWidth={1.75} />
      </span>
      <h3 className="text-h3 text-ink">{title}</h3>
      {description && (
        <p className="measure text-small text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border border-crimson/30 bg-crimson/5 px-6 py-10 text-center shadow-soft",
        className,
      )}
    >
      <h3 className="text-h3 text-crimson">{title}</h3>
      {description && (
        <p className="measure mx-auto mt-1.5 text-small text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
