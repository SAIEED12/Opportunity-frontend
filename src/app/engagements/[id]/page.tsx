import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarClock, CheckCircle2, Flag, Star, Trash2, Users } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Engagement, Project } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import {
  completeEngagementAction,
  deleteMilestoneAction,
  updateMilestoneStatusAction,
} from "@/lib/actions/engagements";
import { TermsForm } from "@/components/engagements/terms-form";
import { MilestoneForm } from "@/components/engagements/milestone-form";
import { ReviewForm } from "@/components/engagements/review-form";
import { MessageButton } from "@/components/messages/message-button";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Engagement" };

export default async function EngagementDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/engagements/${id}`);

  const sp = await searchParams;
  const result = await api<Engagement>(`/engagements/${id}`, { token: session.token });

  if (result.status === 404) notFound();
  if (result.status === 403) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <ErrorState
          title="This engagement is not yours"
          description="Only the client or the freelancer on an engagement can open it."
          action={
            <Link href="/engagements" className="text-sm font-medium text-ink underline">
              Back to engagements
            </Link>
          }
        />
      </div>
    );
  }
  const engagement = result.data;
  if (!result.ok || !engagement) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <ErrorState title="Engagement could not be loaded" description={result.message} />
      </div>
    );
  }

  const projectResult = await api<Project>(`/projects/${engagement.projectId}`);
  const project = projectResult.ok ? projectResult.data : null;

  const milestones = engagement.milestones ?? [];
  const reviews = engagement.reviews ?? [];
  const isClient = engagement.clientUserId === session.user.id;
  const isActive = engagement.status === "ACTIVE";
  const hasReviewed = reviews.some((review) => review.reviewerUserId === session.user.id);
  const error = param(sp.error);

  const counterpartId = isClient ? engagement.freelancerUserId : engagement.clientUserId;
  const doneCount = milestones.filter((milestone) => milestone.status === "DONE").length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/engagements" className="hover:text-ink hover:underline">
          Engagements
        </Link>
        <span aria-hidden className="mx-2">
          /
        </span>
        <span className="text-foreground/70">#{engagement.id.slice(0, 8)}</span>
      </nav>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={engagement.status} />
            <StatusBadge
              status={
                milestones.length > 0 && doneCount === milestones.length
                  ? "COMPLETED"
                  : "PENDING"
              }
              label={`${doneCount}/${milestones.length} milestones done`}
            />
          </div>
          <h1 className="mt-2 text-4xl leading-tight text-ink">
            {project?.title ?? `Project #${engagement.projectId.slice(0, 8)}`}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" />
              You are the {isClient ? "client" : "freelancer"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-4" />
              Started {formatDate(engagement.startedAt)}
            </span>
            {engagement.completedAt && (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4" />
                Completed {formatDate(engagement.completedAt)}
              </span>
            )}
          </p>
        </div>

        {isActive && (
          <details className="group">
            <summary className="flex h-9 cursor-pointer list-none items-center rounded-md border border-border bg-card px-3 text-sm font-medium marker:content-none hover:bg-muted">
              Mark complete…
            </summary>
            <form action={completeEngagementAction.bind(null, engagement.id)} className="mt-2">
              <p className="mb-2 max-w-56 text-xs text-muted-foreground">
                This ends the engagement and unlocks reviews. It cannot be undone.
              </p>
              <button
                type="submit"
                className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Yes, complete it
              </button>
            </form>
          </details>
        )}
      </header>

      <div className="mt-4 space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {param(sp.updated) === "1" && <Alert tone="success">Milestone updated.</Alert>}
        {param(sp.removed) === "1" && <Alert tone="info">Milestone removed.</Alert>}
        {param(sp.completed) === "1" && (
          <Alert tone="success">Engagement completed. You can leave a review now.</Alert>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Terms</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Both sides see the same agreed terms.
            </p>
            <div className="mt-4">
              <TermsForm
                engagementId={engagement.id}
                defaultTerms={engagement.agreedTerms ?? ""}
                editable={isActive}
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl text-ink">Milestones</h2>
              <span className="eyebrow text-muted-foreground">
                {doneCount}/{milestones.length} done
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {milestones.length > 0 ? (
                milestones.map((milestone, index) => (
                  <article
                    key={milestone.id}
                    className="rounded-md border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="eyebrow text-muted-foreground">Milestone {index + 1}</p>
                        <h3 className="mt-0.5 text-lg leading-tight text-ink">
                          {milestone.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Due {formatDate(milestone.dueDate)}
                          {milestone.submittedAt
                            ? ` · submitted ${formatDate(milestone.submittedAt)}`
                            : ""}
                          {milestone.completedAt
                            ? ` · done ${formatDate(milestone.completedAt)}`
                            : ""}
                        </p>
                      </div>
                      <StatusBadge status={milestone.status} />
                    </div>

                    {milestone.description && (
                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                        {milestone.description}
                      </p>
                    )}

                    {milestone.status !== "DONE" && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-border pt-3">
                        {milestone.status === "PENDING" && (
                          <form
                            action={updateMilestoneStatusAction.bind(
                              null,
                              milestone.id,
                              engagement.id,
                            )}
                          >
                            <input type="hidden" name="status" value="SUBMITTED" />
                            <button
                              type="submit"
                              className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                            >
                              Mark submitted
                            </button>
                          </form>
                        )}
                        {milestone.status === "SUBMITTED" && (
                          <>
                            <form
                              action={updateMilestoneStatusAction.bind(
                                null,
                                milestone.id,
                                engagement.id,
                              )}
                            >
                              <input type="hidden" name="status" value="DONE" />
                              <button
                                type="submit"
                                className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                              >
                                Mark done
                              </button>
                            </form>
                            <form
                              action={updateMilestoneStatusAction.bind(
                                null,
                                milestone.id,
                                engagement.id,
                              )}
                            >
                              <input type="hidden" name="status" value="PENDING" />
                              <button
                                type="submit"
                                className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                              >
                                Send back
                              </button>
                            </form>
                          </>
                        )}
                        {milestone.status === "PENDING" && (
                          <form
                            action={deleteMilestoneAction.bind(null, milestone.id, engagement.id)}
                          >
                            <button
                              type="submit"
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-crimson/40 px-3 text-xs font-medium text-crimson hover:bg-crimson/10"
                            >
                              <Trash2 className="size-3.5" /> Delete
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </article>
                ))
              ) : (
                <EmptyState
                  title="No milestones yet"
                  description={
                    isActive
                      ? "Break the work into checkpoints with due dates."
                      : "This engagement has no milestones."
                  }
                />
              )}
            </div>

            {isActive && (
              <details className="mt-5 rounded-md border border-dashed border-border p-4">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink marker:content-none">
                  <Flag className="size-4" /> Add a milestone
                </summary>
                <div className="mt-4">
                  <MilestoneForm engagementId={engagement.id} />
                </div>
              </details>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Messages</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              One thread for this engagement, shared by the client and the
              freelancer.
            </p>
            <div className="mt-3">
              <MessageButton
                contextType="ENGAGEMENT"
                contextId={engagement.id}
                label="Message counterpart"
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-xl text-ink">Participants</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3 border-b border-dashed border-border pb-2">
                <dt className="text-muted-foreground">Client</dt>
                <dd className="font-mono text-xs">
                  #{engagement.clientUserId.slice(0, 8)} {isClient && "(you)"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Freelancer</dt>
                <dd className="font-mono text-xs">
                  #{engagement.freelancerUserId.slice(0, 8)} {!isClient && "(you)"}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              The API returns account ids only, so names cannot be shown here. Your
              counterpart is #{counterpartId.slice(0, 8)}.
            </p>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl text-ink">Reviews</h2>
              <span className="eyebrow text-muted-foreground">{reviews.length}</span>
            </div>

            <div className="mt-3 space-y-3">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-md border border-border bg-background p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-0.5 text-marigold"
                        aria-label={`${review.rating} out of 5`}
                      >
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className="size-3.5"
                            fill={index < review.rating ? "currentColor" : "none"}
                            aria-hidden
                          />
                        ))}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                        {review.comment}
                      </p>
                    )}
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      #{review.reviewerUserId.slice(0, 8)} → #{review.revieweeUserId.slice(0, 8)}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No reviews yet.{" "}
                  {engagement.status !== "COMPLETED"
                    ? "They unlock once the engagement is completed."
                    : ""}
                </p>
              )}
            </div>

            {engagement.status === "COMPLETED" && !hasReviewed && (
              <div className="mt-4 border-t border-dashed border-border pt-4">
                <p className="mb-3 text-xs text-muted-foreground">
                  Rate your experience with #{counterpartId.slice(0, 8)}.
                </p>
                <ReviewForm engagementId={engagement.id} />
              </div>
            )}
            {hasReviewed && (
              <p className="mt-3 text-xs text-muted-foreground">
                You already reviewed this engagement.
              </p>
            )}
          </section>

          <section className="rounded-lg border border-border bg-card p-5 text-sm">
            <h2 className="text-xl text-ink">Details</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                <dt className="text-muted-foreground">Status</dt>
                <dd>{humanize(engagement.status)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                <dt className="text-muted-foreground">Proposal</dt>
                <dd className="font-mono text-xs">
                  {engagement.proposalId ? `#${engagement.proposalId.slice(0, 8)}` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="text-xs">{formatDateTime(engagement.createdAt)}</dd>
              </div>
            </dl>
            {project && (
              <Link
                href={`/projects/${project.id}`}
                className="mt-3 inline-block text-xs font-medium text-ink underline-offset-4 hover:underline"
              >
                View the project brief →
              </Link>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
