import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarClock, ExternalLink, MapPin, Users } from "lucide-react";

import { api } from "@/lib/api";
import { dateInputValue, formatDate, formatDateTime, humanize, initials } from "@/lib/format";
import { normalizeJob } from "@/lib/normalize";
import { getSession } from "@/lib/session";
import type { Application, Job } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import {
  closeJobAction,
  deleteJobAction,
  publishJobAction,
} from "@/lib/actions/employer";
import { JobForm } from "@/components/employer/job-form";
import { ApplicationReview } from "@/components/employer/application-review";
import { MessageButton } from "@/components/messages/message-button";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { Alert } from "@/components/ui/alert";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Manage job" };

const TERMINAL = new Set(["ACCEPTED", "REJECTED", "WITHDRAWN"]);

export default async function EmployerJobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/employer/jobs/${id}`);

  const sp = await searchParams;
  const applicationStatus = param(sp.applicationStatus);
  const page = pageParam(sp.page);

  const [mine, applications] = await Promise.all([
    api<Job[]>("/jobs/mine", { token: session.token }),
    api<Application[]>(
      `/jobs/${id}/applications?page=${page}&limit=10${
        applicationStatus ? `&status=${applicationStatus}` : ""
      }`,
      { token: session.token },
    ),
  ]);

  const job = (mine.data ?? []).map(normalizeJob).find((entry) => entry.id === id);
  if (!job) notFound();

  const error = param(sp.error);
  const total = applications.meta?.total ?? 0;
  const totalPages =
    applications.meta?.totalPages ?? Math.max(1, Math.ceil(total / 10));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/employer/jobs" className="hover:text-ink hover:underline">
          My jobs
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">#{job.id.slice(0, 8)}</span>
      </nav>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={job.status} />
            <StatusBadge status={job.jobType} label={humanize(job.jobType)} />
          </div>
          <h1 className="mt-2 text-4xl leading-tight text-ink">{job.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {job.location ?? (job.jobType === "REMOTE" ? "Remote" : "Location not specified")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-4" />
              Closes {formatDate(job.deadline)}
            </span>
            {job.status === "OPEN" && (
              <Link
                href={`/jobs/${job.id}`}
                className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
              >
                Public page <ExternalLink className="size-3.5" />
              </Link>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {job.status === "DRAFT" && (
            <form action={publishJobAction.bind(null, job.id)}>
              <button
                type="submit"
                className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Publish
              </button>
            </form>
          )}
          {job.status !== "CLOSED" && (
            <form action={closeJobAction.bind(null, job.id)}>
              <button
                type="submit"
                className="h-9 rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
              >
                Close
              </button>
            </form>
          )}
          {job.status === "DRAFT" && (
            <form action={deleteJobAction.bind(null, job.id)}>
              <button
                type="submit"
                className="h-9 rounded-md border border-crimson/40 px-3 text-sm font-medium text-crimson hover:bg-crimson/10"
              >
                Delete draft
              </button>
            </form>
          )}
        </div>
      </header>

      <div className="mt-4 space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {param(sp.published) === "1" && <Alert tone="success">Job published.</Alert>}
        {param(sp.closed) === "1" && <Alert tone="info">Job closed. It no longer appears on the public board.</Alert>}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl text-ink">Applicants</h2>
            <span className="eyebrow inline-flex items-center gap-1 text-muted-foreground">
              <Users className="size-3.5" /> {total}
            </span>
          </div>

          <div className="mt-3">
            <FilterTabs
              basePath={`/employer/jobs/${job.id}`}
              paramName="applicationStatus"
              current={applicationStatus}
              options={[
                { value: undefined, label: "All" },
                { value: "PENDING", label: "Pending" },
                { value: "REVIEWING", label: "Reviewing" },
                { value: "ACCEPTED", label: "Accepted" },
                { value: "REJECTED", label: "Rejected" },
                { value: "WITHDRAWN", label: "Withdrawn" },
              ]}
            />
          </div>

          <div className="mt-4 space-y-4">
            {!applications.ok ? (
              <ErrorState
                title="Applicants could not be loaded"
                description={applications.message}
              />
            ) : applications.data && applications.data.length > 0 ? (
              applications.data.map((application) => {
                const applicantName =
                  application.applicant?.fullName?.trim() ||
                  `Applicant #${application.applicantId.slice(0, 8)}`;
                const applicantEmail = application.applicant?.email?.trim();
                return (
                  <article
                    key={application.id}
                    className="rounded-md border border-border bg-background p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/10 bg-primary/10 font-mono text-[11px] font-semibold text-primary"
                      >
                        {initials(application.applicant?.fullName)}
                      </span>
                      <div className="min-w-0 flex-1">
                        {application.applicant ? (
                          <Link
                            href={`/profiles/${application.applicant.id}`}
                            className="inline-block max-w-full truncate font-medium text-ink underline-offset-4 hover:underline"
                          >
                            {applicantName}
                          </Link>
                        ) : (
                          <p className="truncate font-medium text-ink">
                            {applicantName}
                          </p>
                        )}
                        {applicantEmail && (
                          <p className="truncate text-xs text-muted-foreground">
                            {applicantEmail}
                          </p>
                        )}
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          Applied {formatDateTime(application.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>

                    {application.coverLetter && (
                      <p className="mt-2 max-h-40 overflow-auto text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                        {application.coverLetter}
                      </p>
                    )}
                    {application.resumeUrl && (
                      <a
                        href={application.resumeUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink underline-offset-4 hover:underline"
                      >
                        Resume link <ExternalLink className="size-3" />
                      </a>
                    )}

                    <div className="mt-3 border-t border-dashed border-border pt-3">
                      <MessageButton
                        contextType="APPLICATION"
                        contextId={application.id}
                        label="Message applicant"
                      />
                    </div>

                    {!TERMINAL.has(application.status) && (
                      <ApplicationReview
                        applicationId={application.id}
                        status={application.status}
                      />
                    )}
                  </article>
                );
              })
            ) : (
              <EmptyState
                title={applicationStatus ? "No applicants with that status" : "No applicants yet"}
                description={
                  applicationStatus
                    ? "Clear the filter to see every application."
                    : job.status === "OPEN"
                      ? "Applications appear here as job seekers apply."
                      : "Publish the job so seekers can apply."
                }
              />
            )}
          </div>

          {applications.ok && (
            <Pagination
              className="mt-5"
              page={page}
              totalPages={totalPages}
              total={total}
              basePath={`/employer/jobs/${job.id}`}
              params={{ applicationStatus }}
            />
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-xl text-ink">Edit job</h2>
            {job.status === "CLOSED" ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Closed jobs cannot be edited.
              </p>
            ) : (
              <div className="mt-3">
                <JobForm
                  mode="update"
                  jobId={job.id}
                  defaults={{
                    title: job.title,
                    description: job.description,
                    jobType: job.jobType,
                    location: job.location ?? "",
                    deadline: dateInputValue(job.deadline),
                  }}
                />
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
