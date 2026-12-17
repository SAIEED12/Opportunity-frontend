import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  formatDate,
  formatMoneyRange,
  formatRelativeTime,
  humanize,
} from "@/lib/format";
import type {
  SavedJobSummary,
  SavedOpportunity,
  SavedProjectSummary,
} from "@/lib/types";
import { CompanyMark } from "@/components/marketplace/company-mark";
import { UnsaveButton } from "@/components/saved/unsave-button";
import { StatusBadge } from "@/components/ui/status-badge";

function Chip({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "accent";
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-medium",
        tone === "accent"
          ? "border-marigold/40 bg-marigold/10 text-accent-foreground"
          : "border-border bg-muted/60 text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

function JobSummary({ job }: { job: SavedJobSummary }) {
  return (
    <>
      <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <CompanyMark name={job.organization?.name} className="size-6 shrink-0" />
        <span className="truncate font-medium text-ink/80">
          {job.organization?.name ?? "Organization"}
        </span>
        <span aria-hidden>·</span>
        <span className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {job.jobType === "REMOTE"
              ? "Remote"
              : job.location?.trim() || "Location not specified"}
          </span>
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip tone="accent">{humanize(job.jobType)}</Chip>
        {job.deadline && (
          <Chip>Closes {formatDate(job.deadline)}</Chip>
        )}
      </div>
    </>
  );
}

function ProjectSummary({ project }: { project: SavedProjectSummary }) {
  return (
    <>
      <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-secondary text-secondary-foreground">
          <UserRound className="size-3.5" aria-hidden />
        </span>
        <span className="truncate font-medium text-ink/80">
          {project.client?.fullName ?? "Client"}
        </span>
        <span aria-hidden>·</span>
        <span className="truncate">{humanize(project.projectType)}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip tone="accent">
          {formatMoneyRange(project.budgetMin, project.budgetMax, project.currency)}
        </Chip>
        {project.deadline && <Chip>Due {formatDate(project.deadline)}</Chip>}
      </div>
    </>
  );
}

/** One saved row from `GET /saved-opportunities`, rendered as a compact card. */
export function SavedCard({ item }: { item: SavedOpportunity }) {
  const isJob = item.targetType === "JOB";
  const opportunity = item.opportunity;
  const href = opportunity
    ? isJob
      ? `/jobs/${opportunity.id}`
      : `/projects/${opportunity.id}`
    : null;

  return (
    <article className="card-lift group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft hover:border-ink/20">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-muted-foreground">
            {isJob ? "Job" : "Project"}
          </p>
          <h3 className="mt-0.5 text-h3 leading-tight text-ink">
            {href && opportunity ? (
              <Link href={href} className="underline-offset-4 hover:underline">
                {opportunity.title}
              </Link>
            ) : (
              "Listing no longer available"
            )}
          </h3>
        </div>
        {opportunity && (
          <StatusBadge
            status={opportunity.status}
            label={
              !isJob && opportunity.status === "OPEN"
                ? "Open for bids"
                : undefined
            }
          />
        )}
      </div>

      {!opportunity ? (
        <p className="mt-3 text-small text-muted-foreground">
          This listing was removed or is no longer open. You can clear it from your
          saved list.
        </p>
      ) : isJob ? (
        <JobSummary job={opportunity as SavedJobSummary} />
      ) : (
        <ProjectSummary project={opportunity as SavedProjectSummary} />
      )}

      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">
            Saved {formatRelativeTime(item.createdAt)}
          </span>
          <div className="flex items-center gap-2">
            {href && (
              <Link
                href={href}
                className="inline-flex h-11 items-center gap-1 px-2 text-xs font-medium text-ink hover:underline"
              >
                {isJob ? "View job" : "View brief"}
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            )}
            <UnsaveButton
              savedId={item.id}
              returnPath="/saved"
              label={isJob ? "Remove job" : "Remove brief"}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
