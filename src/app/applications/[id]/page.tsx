import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Briefcase, CalendarDays, ExternalLink, MapPin } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Application } from "@/lib/types";
import { withdrawApplicationAction } from "@/lib/actions/seeker";
import { StatusTimeline } from "@/components/seeker/status-timeline";
import { WithdrawButton } from "@/components/seeker/withdraw-button";
import { MessageButton } from "@/components/messages/message-button";
import { ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Application" };

const TERMINAL = new Set(["ACCEPTED", "REJECTED", "WITHDRAWN"]);

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/applications/${id}`);

  const result = await api<Application>(`/applications/${id}`, { token: session.token });

  if (result.status === 404) notFound();
  if (result.status === 403) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState
          title="This application is not yours"
          description="Only the applicant, the job owner, or an admin can open it."
          action={
            <Link href="/applications" className="text-sm font-medium text-ink underline">
              Back to my applications
            </Link>
          }
        />
      </div>
    );
  }
  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Application could not be loaded"
          description={result.message}
          action={
            <Link href="/applications" className="text-sm font-medium text-ink underline">
              Back to my applications
            </Link>
          }
        />
      </div>
    );
  }

  const application = result.data;
  const job = application.job;
  const canWithdraw = !TERMINAL.has(application.status);
  const jobLink = job && job.status === "OPEN" ? `/jobs/${job.id}` : null;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/applications" className="hover:text-ink hover:underline">
          Applications
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">#{application.id.slice(0, 8)}</span>
      </nav>

      <header className="mt-4 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={application.status} />
          <span className="eyebrow text-muted-foreground">
            Applied {formatDateTime(application.createdAt)}
          </span>
        </div>
        <h1 className="mt-3 text-4xl leading-tight text-ink">
          {job?.title ?? "Job application"}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {job && (
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="size-4" />
              {humanize(job.jobType)}
            </span>
          )}
          {job?.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {job.location}
            </span>
          )}
          {job?.deadline && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              Deadline {formatDate(job.deadline)}
            </span>
          )}
          {jobLink && (
            <Link
              href={jobLink}
              className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
            >
              View job <ExternalLink className="size-3.5" />
            </Link>
          )}
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-xl text-ink">Cover letter</h2>
            {application.coverLetter ? (
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                {application.coverLetter}
              </p>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No cover letter submitted.</p>
            )}

            <h3 className="eyebrow mt-5 text-muted-foreground">Resume</h3>
            {application.resumeUrl ? (
              <a
                href={application.resumeUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
              >
                Open resume link <ExternalLink className="size-3.5" />
              </a>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">No resume link submitted.</p>
            )}
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-xl text-ink">Status history</h2>
            <div className="mt-3">
              <StatusTimeline history={application.statusHistory ?? []} />
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Messages</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Ask a question or share an update. One thread stays attached to this
              application.
            </p>
            <div className="mt-3">
              <MessageButton
                contextType="APPLICATION"
                contextId={application.id}
                label="Message about this application"
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Withdraw</h2>
            {canWithdraw ? (
              <>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Pulling out keeps the history on record but closes the application.
                </p>
                <div className="mt-3">
                  <WithdrawButton
                    action={withdrawApplicationAction.bind(null, application.id)}
                    label="Withdraw application"
                    confirmText="Withdraw this application? The employer will see it as withdrawn."
                  />
                </div>
              </>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                This application is {application.status.toLowerCase()} and can no longer be
                withdrawn.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
