"use client";

import { useCallback, useState } from "react";
import { ExternalLink, Plus } from "lucide-react";

import { deletePortfolioItemAction } from "@/lib/actions/profile";
import type { PortfolioItem } from "@/lib/types";
import { DeleteItemButton } from "@/components/profile/delete-item-button";
import { PortfolioForm } from "@/components/profile/portfolio-form";

const SMALL_BUTTON =
  "inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-ink transition-colors hover:bg-muted";

export function PortfolioSection({ items }: { items: PortfolioItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-xl text-ink">Portfolio</h2>
            <span className="eyebrow font-mono text-muted-foreground">
              {items.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Selected work with links you can stand behind.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open === "new"}
          onClick={() => setOpen(open === "new" ? null : "new")}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-ink transition-colors hover:bg-muted"
        >
          <Plus className="size-3.5" aria-hidden />
          {open === "new" ? "Close" : "Add portfolio item"}
        </button>
      </div>

      {open === "new" && <PortfolioForm onDone={close} />}

      {items.length === 0 ? (
        open !== "new" && (
          <p className="mt-4 rounded-md border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">
            No portfolio items added yet.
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
                  <h3 className="font-medium text-ink">{item.title}</h3>
                  {item.description && (
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                      {item.description}
                    </p>
                  )}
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
                    action={deletePortfolioItemAction.bind(null, item.id)}
                    confirmText={`Delete "${item.title}" from your portfolio?`}
                  />
                </div>
              </div>

              {(item.projectUrl || item.repositoryUrl) && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  {item.projectUrl && (
                    <a
                      href={item.projectUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
                    >
                      Project link
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                  {item.repositoryUrl && (
                    <a
                      href={item.repositoryUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
                    >
                      Repository
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </div>
              )}

              {item.technologies && item.technologies.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {item.technologies.map((tech, index) => (
                    <li
                      key={`${tech}-${index}`}
                      className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}

              {open === item.id && (
                <PortfolioForm item={item} onDone={close} />
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
