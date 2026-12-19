import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarClock, ExternalLink, UserRound } from "lucide-react";

import { api } from "@/lib/api";
import { dateInputValue, formatDate, formatDateTime, formatMoney, humanize } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { Project, Proposal } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { closeProjectAction } from "@/lib/actions/projects";
import { ProjectForm } from "@/components/employer/project-form";
import { MessageButton } from "@/components/messages/message-button";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Manage project" };

export default async function EmployerProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/employer/projects/${id}`);

  const sp = await searchParams;
  const [projectResult, proposalsResult] = await Promise.all([
    api<Project>(`/projects/${id}`),
    api<Proposal[]>(`/projects/${id}/proposals`, { token: session.token }),
  ]);

  if (projectResult.status === 404) notFound();
  const project = projectResult.data;
  if (!projectResult.ok || !project) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <ErrorState title="Project could not be loaded" description={projectResult.message} />
      </div>
    );
  }

  const role = primaryRole(session.user.roles);
  const isOwner = project.client?.id === session.user.id;
  if (!isOwner && role !== "ADMIN") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <ErrorState
          title="This project is not yours"
          description="Only the client who posted it (or an admin) can manage it."
          action={
            <Link href="/employer/projects" className="text-sm font-medium text-ink underline">
              Back to my projects
            </Link>
          }
        />
      </div>
    );
  }

  const error = param(sp.error);
  const proposals = proposalsResult.data ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/employer/projects" className="hover:text-ink hover:underline">
          My projects
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">#{project.id.slice(0, 8)}</span>
      </nav>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            <StatusBadge status={project.projectType} label={humanize(project.projectType)} />
          </div>
          <h1 className="mt-2 text-4xl leading-tight text-ink">{project.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-4" />
              {project.client?.fullName ?? "You"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-4" />
              Due {formatDate(project.deadline)}
            </span>
            <Link
              href={`/projects/${project.id}`}
              className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
            >
              Public page <ExternalLink className="size-3.5" />
            </Link>
          </p>
        </div>

        {project.status !== "CLOSED" && (
          <form action={closeProjectAction.bind(null, project.id)}>
            <button
              type="submit"
              className="h-9 rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
            >
              Close project
            </button>
          </form>
        )}
      </header>

      <div className="mt-4 space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {param(sp.closed) === "1" && <Alert tone="info">Project closed.</Alert>}
        <Alert tone="warning" title="Publishing is not available">
          The API cannot move a project out of DRAFT, and proposals require an open project.
          Accepting or declining bids is therefore disabled here.
        </Alert>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl text-ink">Proposals</h2>
            <span className="eyebrow text-muted-foreground">{proposals.length}</span>
          </div>

          <div className="mt-3 space-y-3">
            {!proposalsResult.ok ? (
              <ErrorState title="Proposals could not be loaded" description={proposalsResult.message} />
            ) : proposals.length > 0 ? (
              proposals.map((proposal) => (
                <article key={proposal.id} className="rounded-md border border-border bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/profiles/${proposal.freelancer.id}`}
                        className="font-medium text-ink underline-offset-4 hover:underline"
                      >
                        {proposal.freelancer.fullName}
                      </Link>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {formatDateTime(proposal.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={proposal.status} />
                  </div>
                  <p className="mt-1 font-display text-lg text-ink">
                    {formatMoney(proposal.proposedAmount, proposal.project.currency)}
                    {proposal.proposedRate
                      ? ` · ${formatMoney(proposal.proposedRate, proposal.project.currency)}/hr`
                      : ""}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                    {proposal.coverLetter}
                  </p>
                  {proposal.status !== "WITHDRAWN" && (
                    <div className="mt-3 border-t border-dashed border-border pt-3">
                      <MessageButton
                        contextType="PROPOSAL"
                        contextId={proposal.id}
                        label="Message freelancer"
                      />
                    </div>
                  )}
                </article>
              ))
            ) : (
              <EmptyState
                title="No proposals yet"
                description="Bids appear here once the project is open and a seeker sends one."
              />
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Edit project</h2>
            {project.status === "CLOSED" ? (
              <p className="mt-1 text-sm text-muted-foreground">Closed projects cannot be edited.</p>
            ) : (
              <div className="mt-3">
                <ProjectForm
                  mode="update"
                  projectId={project.id}
                  defaults={{
                    title: project.title,
                    description: project.description,
                    projectType: project.projectType,
                    budgetMin: project.budgetMin ?? "",
                    budgetMax: project.budgetMax ?? "",
                    currency: project.currency,
                    deadline: dateInputValue(project.deadline),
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
