import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import { formatDate, formatMoney, humanize, truncate } from "@/lib/format";
import type { Job, Organization, Project } from "@/lib/types";

export function JobCard({ job }: { job: Job }) {
  return (
    <article
      className="stub flex flex-col p-4 transition-shadow hover:shadow-sm"
      style={{ "--spine": "var(--ink)" } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-muted-foreground">
          {job.organization?.name ?? "Organization"}
        </p>
        <span className="stamp text-ink">{humanize(job.jobType)}</span>
      </div>
      <h3 className="mt-1.5 text-xl leading-tight text-ink">
        <Link href={`/jobs/${job.id}`} className="underline-offset-4 hover:underline">
          {job.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {truncate(job.description, 180)}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <MapPin className="size-3.5" />
          {job.location ?? "Anywhere"}
          <span aria-hidden>·</span>
          <span className="font-mono">Closes {formatDate(job.deadline)}</span>
        </span>
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
        >
          View job <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      className="stub flex flex-col p-4 transition-shadow hover:shadow-sm"
      style={{ "--spine": "var(--marigold)" } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-muted-foreground">
          {project.client?.fullName ?? "Client"} · {humanize(project.projectType)}
        </p>
        <span className="stamp text-accent-foreground">
          {project.status === "OPEN" ? "Open for bids" : humanize(project.status)}
        </span>
      </div>
      <h3 className="mt-1.5 text-xl leading-tight text-ink">
        <Link href={`/projects/${project.id}`} className="underline-offset-4 hover:underline">
          {project.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {truncate(project.description, 180)}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
        <span className="font-mono text-muted-foreground">
          Budget {formatMoney(project.budgetMin, project.currency)}
          {project.budgetMax ? ` – ${formatMoney(project.budgetMax, project.currency)}` : "+"}
        </span>
        <Link
          href={`/projects/${project.id}`}
          className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
        >
          View brief <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function OrganizationCard({ organization }: { organization: Organization }) {
  return (
    <article className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-ink font-display text-lg text-primary-foreground">
          {organization.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-lg leading-tight text-ink">{organization.name}</h3>
          <p className="eyebrow mt-0.5 text-muted-foreground">
            {organization.industry ?? "Organization"}
            {organization.location ? ` · ${organization.location}` : ""}
          </p>
        </div>
        {organization.isVerified ? (
          <span className="stamp ml-auto shrink-0 text-ink">Verified</span>
        ) : (
          <span className="stamp ml-auto shrink-0 text-muted-foreground">Unverified</span>
        )}
      </div>
      {organization.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {organization.description}
        </p>
      )}
    </article>
  );
}
