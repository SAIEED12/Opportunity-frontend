"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";

import { deleteExperienceAction } from "@/lib/actions/profile";
import { formatDateRange } from "@/lib/format";
import type { Experience } from "@/lib/types";
import { DeleteItemButton } from "@/components/profile/delete-item-button";
import { ExperienceForm } from "@/components/profile/experience-form";

const SMALL_BUTTON =
  "inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-ink transition-colors hover:bg-muted";

export function ExperienceSection({ items }: { items: Experience[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-xl text-ink">Experience</h2>
            <span className="eyebrow font-mono text-muted-foreground">
              {items.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Roles that show the arc of your work.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open === "new"}
          onClick={() => setOpen(open === "new" ? null : "new")}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-ink transition-colors hover:bg-muted"
        >
          <Plus className="size-3.5" aria-hidden />
          {open === "new" ? "Close" : "Add experience"}
        </button>
      </div>

      {open === "new" && <ExperienceForm onDone={close} />}

      {items.length === 0 ? (
        open !== "new" && (
          <p className="mt-4 rounded-md border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">
            No experience added yet.
          </p>
        )
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-medium text-ink">{item.jobTitle}</h3>
                  <p className="text-sm text-ink/80">{item.organization}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[item.employmentType, item.location]
                      .filter(Boolean)
                      .join(" · ") || "No type or location listed"}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {formatDateRange(
                      item.startDate,
                      item.endDate,
                      item.isCurrent,
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-expanded={open === item.id}
                    onClick={() =>
                      setOpen(open === item.id ? null : item.id)
                    }
                    className={SMALL_BUTTON}
                  >
                    {open === item.id ? "Close" : "Edit"}
                  </button>
                  <DeleteItemButton
                    action={deleteExperienceAction.bind(null, item.id)}
                    confirmText={`Delete "${item.jobTitle}" from your experience?`}
                  />
                </div>
              </div>

              {item.description && (
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                  {item.description}
                </p>
              )}

              {open === item.id && (
                <ExperienceForm experience={item} onDone={close} />
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
