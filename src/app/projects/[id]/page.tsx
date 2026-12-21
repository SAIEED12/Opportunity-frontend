import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, UserRound } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatMoneyRange, formatRelative, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import { findSavedOpportunity } from "@/lib/saved";
import type { Project } from "@/lib/types";
import { proposalAction } from "@/lib/actions/marketplace";
import { ProposalForm } from "@/components/marketplace/proposal-form";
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
  const result = await api<Project>(`/projects/${id}`, { revalidate: 30 });
  return { title: result.ok && result.data ? result.data.title : "Project" };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, session] = await Promise.all([
    api<Project>(`/projects/${id}`, { revalidate: 30 }),
    getSession(),
  ]);

  if (result.status === 404) notFound();
  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ErrorState title="Project could not be loaded" description={result.message} />
      </div>
    );
  }

  const project = result.data;
  const isSeeker = session?.user.roles.includes("JOB_SEEKER") ?? false;
  const isOwner = session?.user.id === project.client?.id;
  const canManage = isOwner || (session?.user.roles.includes("ADMIN") ?? false);
  if (project.status === "DRAFT" && !canManage) notFound();
  const canSave = Boolean(session && isSeeker && !isOwner && project.status === "OPEN");
  const savedRow = canSave && session
    ? await findSavedOpportunity(session.token, "PROJECT", project.id)
    : null;
  const budget = formatMoneyRange(project.budgetMin, project.budgetMax, project.currency);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/projects" className="hover:text-ink hover:underline">
          Projects
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">{humanize(project.projectType)}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <header className="border-b border-border pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <StatusBadge status={project.projectType} label={humanize(project.projectType)} />
            </div>
            <h1 className="mt-3 text-4xl leading-tight text-ink">{project.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-4" />
                {project.client?.fullName ?? "Client"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-4" />
                Due {formatDate(project.deadline)}
              </span>
              <span className="font-mono text-xs">
                Posted {formatRelative(project.createdAt)}
              </span>
            </p>
          </header>

          <section className="mt-6">
            <h2 className="text-xl text-ink">The brief</h2>
            <div className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
              {project.description}
            </div>
          </section>

          {project.projectSkills && project.projectSkills.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl text-ink">Skills needed</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {project.projectSkills.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
                  >
                    {item.skill?.name ?? "Skill"}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl text-ink">
                {project.status === "OPEN" ? "Send a proposal" : "Project status"}
              </h2>
              <span className="font-mono text-xs text-muted-foreground">{budget}</span>
            </div>
            <div className="mt-4">
              {!session ? (
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Log in as a job seeker to bid on this brief. The client sees your bid,
                    cover letter and profile.
                  </p>
                  <Link
                    href={`/login?next=/projects/${project.id}`}
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Log in to bid
                  </Link>
                </div>
              ) : isOwner ? (
                <p className="rounded-md border border-border bg-secondary px-3 py-2 text-sm">
                  You posted this project. Manage its proposals from the employer workspace.
                </p>
              ) : project.status !== "OPEN" ? (
                <p className="rounded-md border border-border bg-secondary px-3 py-2 text-sm">
                  This brief is {project.status.toLowerCase()} and is not taking proposals
                  yet.
                </p>
              ) : isSeeker ? (
                <ProposalForm
                  action={proposalAction.bind(null, project.id, project.projectType)}
                  projectType={project.projectType}
                  currency={project.currency}
                />
              ) : (
                <p className="rounded-md border border-border bg-secondary px-3 py-2 text-sm">
                  You are signed in as an employer or admin. Only job seeker accounts can
                  submit proposals.
                </p>
              )}
            </div>
            {canSave && (
              <div className="mt-4 border-t border-dashed border-border pt-4">
                <SaveButton
                  targetType="PROJECT"
                  targetId={project.id}
                  savedId={savedRow?.id ?? null}
                  returnPath={`/projects/${project.id}`}
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
