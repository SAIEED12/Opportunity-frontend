import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, CalendarClock, MapPin, ArrowUpRight } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatRelative, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import { findSavedOpportunity } from "@/lib/saved";
import type { Job } from "@/lib/types";
import { applyAction } from "@/lib/actions/marketplace";
import { ApplyForm } from "@/components/marketplace/apply-form";
import { SaveButton } from "@/components/marketplace/save-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorState } from "@/components/ui/states";

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await api<Job>(`/jobs/${id}`, { revalidate: 30 });
  return { title: result.ok && result.data ? result.data.title : "Job" };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, session] = await Promise.all([
    api<Job>(`/jobs/${id}`, { revalidate: 30 }),
    getSession(),
  ]);

  if (result.status === 404) notFound();
  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ErrorState title="Job could not be loaded" description={result.message} />
      </div>
    );
  }

  const job = result.data;
  const isSeeker = session?.user.roles.includes("JOB_SEEKER") ?? false;
  const savedRow =
    session && isSeeker && job.status === "OPEN"
      ? await findSavedOpportunity(session.token, "JOB", job.id)
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/jobs" className="hover:text-ink hover:underline">
          Jobs
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">{humanize(job.jobType)}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <header className="border-b border-border pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={job.status} />
              <StatusBadge status={job.jobType} label={humanize(job.jobType)} />
            </div>
            <h1 className="mt-3 text-4xl leading-tight text-ink">{job.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-4" />
                {job.organization?.name ?? "Organization"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" />
                {job.location ?? (job.jobType === "REMOTE" ? "Remote" : "Location not specified")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-4" />
                Closes {formatDate(job.deadline)}
              </span>
            </p>
          </header>

          <section className="mt-6">
            <h2 className="text-xl text-ink">About the role</h2>
            <div className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
              {job.description}
            </div>
          </section>

          {job.organization && (
            <section className="mt-8 rounded-lg border border-border bg-card p-4">
              <p className="eyebrow text-muted-foreground">Posted by</p>
              <div className="mt-2 flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-primary font-display text-lg text-primary-foreground">
                  {job.organization.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <h2 className="text-lg leading-tight text-ink">
                    <Link
                      href={`/organizations/${job.organization.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {job.organization.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {[job.organization.industry, job.organization.location]
                      .filter(Boolean)
                      .join(" · ") || "Organization profile"}
                  </p>
                  {job.organization.description && (
                    <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                      {job.organization.description}
                    </p>
                  )}
                  <Link
                    href={`/organizations/${job.organization.id}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink underline-offset-4 hover:underline"
                  >
                    View organization
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
                {job.organization.isVerified && (
                  <StatusBadge status="VERIFIED" className="ml-auto" />
                )}
              </div>
            </section>
          )}
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl text-ink">Apply</h2>
              <span className="eyebrow text-muted-foreground">
                Posted {formatRelative(job.createdAt)}
              </span>
            </div>
            <div className="mt-4">
              {!session ? (
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Log in as a job seeker to apply. Your cover letter and resume link are
                    sent to the employer.
                  </p>
                  <Link
                    href={`/login?next=/jobs/${job.id}`}
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Log in to apply
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border text-sm font-medium hover:bg-muted"
                  >
                    Create an account
                  </Link>
                </div>
              ) : isSeeker ? (
                <ApplyForm action={applyAction.bind(null, job.id)} />
              ) : (
                <p className="rounded-md border border-border bg-secondary px-3 py-2 text-sm text-secondary-foreground">
                  You are signed in as an employer or admin. Only job seeker accounts can
                  apply to a job.
                </p>
              )}
            </div>
            {session && isSeeker && job.status === "OPEN" && (
              <div className="mt-4 border-t border-dashed border-border pt-4">
                <SaveButton
                  targetType="JOB"
                  targetId={job.id}
                  savedId={savedRow?.id ?? null}
                  returnPath={`/jobs/${job.id}`}
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
