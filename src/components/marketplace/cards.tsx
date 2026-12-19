import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  formatDate,
  formatMoneyRange,
  formatPosted,
  humanize,
  truncate,
} from "@/lib/format";
import type { Job, Organization, Project } from "@/lib/types";
import { CompanyMark } from "@/components/marketplace/company-mark";
import { StatusBadge } from "@/components/ui/status-badge";

function Chip({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "accent" }) {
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

function locationLabel(job: Job): string {
  if (job.jobType === "REMOTE") return "Remote";
  return job.location?.trim() || "Location not specified";
}

export function JobCard({
  job,
  showOrganization = true,
}: {
  job: Job;
  showOrganization?: boolean;
}) {
  const organization = job.organization;
  return (
    <article className="card-lift group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft hover:border-ink/20">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-h3 leading-tight text-ink">
          <Link href={`/jobs/${job.id}`} className="underline-offset-4 hover:underline">
            {job.title}
          </Link>
        </h3>
        {job.status === "OPEN" && <StatusBadge status="OPEN" />}
      </div>

      <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        {showOrganization && (
          <>
            <CompanyMark
              name={organization?.name}
              logo={organization?.logo}
              className="size-6 shrink-0"
            />
            <span className="truncate font-medium text-ink/80">
              {organization?.name ?? "Organization"}
            </span>
            <span aria-hidden>·</span>
          </>
        )}
        <span className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{locationLabel(job)}</span>
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-small text-muted-foreground">
        {truncate(job.description, 180)}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip tone="accent">{humanize(job.jobType)}</Chip>
        {job.jobType === "REMOTE" && <Chip>Remote</Chip>}
        {job.deadline && <Chip>Closes {formatDate(job.deadline)}</Chip>}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="size-3.5" aria-hidden />
            {formatPosted(job.createdAt)}
          </span>
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
          >
            View job{" "}
            <ArrowUpRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card-lift group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft hover:border-ink/20">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-h3 leading-tight text-ink">
          <Link
            href={`/projects/${project.id}`}
            className="underline-offset-4 hover:underline"
          >
            {project.title}
          </Link>
        </h3>
        <StatusBadge
          status={project.status}
          label={project.status === "OPEN" ? "Open for bids" : humanize(project.status)}
        />
      </div>

      <p className="mt-2 min-w-0 truncate text-xs text-muted-foreground">
        <span className="font-medium text-ink/80">{project.client?.fullName ?? "Client"}</span>
        {" · "}
        {humanize(project.projectType)} · {formatPosted(project.createdAt)}
      </p>

      <p className="mt-3 line-clamp-2 text-small text-muted-foreground">
        {truncate(project.description, 180)}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip tone="accent">
          {formatMoneyRange(project.budgetMin, project.budgetMax, project.currency)}
        </Chip>
        {project.deadline && <Chip>Due {formatDate(project.deadline)}</Chip>}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
          <span className="text-muted-foreground">Proposals welcome</span>
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
          >
            View brief{" "}
            <ArrowUpRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function OrganizationCard({ organization }: { organization: Organization }) {
  return (
    <article className="card-lift group flex flex-col rounded-lg border border-border bg-card p-5 shadow-soft hover:border-ink/20">
      <div className="flex items-start gap-3">
        <CompanyMark name={organization.name} logo={organization.logo} />
        <div className="min-w-0">
          <h3 className="truncate text-h3 leading-tight text-ink">
            <Link
              href={`/organizations/${organization.id}`}
              className="underline-offset-4 hover:underline"
            >
              {organization.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {organization.industry ?? "Organization"}
            {organization.location ? ` · ${organization.location}` : ""}
          </p>
        </div>
        {organization.isVerified ? (
          <StatusBadge status="VERIFIED" className="ml-auto" />
        ) : (
          <StatusBadge status="UNVERIFIED" label="Unverified" className="ml-auto" />
        )}
      </div>
      {organization.description && (
        <p className="mt-3 line-clamp-2 text-small text-muted-foreground">
          {organization.description}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {organization.isVerified ? "Verified employer" : "Organization profile"}
        </span>
        <Link
          href={`/organizations/${organization.id}`}
          aria-label={`View ${organization.name}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink underline-offset-4 hover:underline"
        >
          View organization
          <ArrowUpRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </div>
    </article>
  );
}
