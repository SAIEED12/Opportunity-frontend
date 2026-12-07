import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatMoney, humanize } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { Project } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { ProjectForm } from "@/components/employer/project-form";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusStamp } from "@/components/ui/status-stamp";

export const metadata: Metadata = { title: "My projects" };

export default async function EmployerProjectsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/projects");

  const sp = await searchParams;
  const role = primaryRole(session.user.roles);
  const result = await api<Project[]>("/projects?limit=100", { token: session.token });
  const all = result.data ?? [];
  const projects =
    role === "ADMIN" ? all : all.filter((project) => project.client?.id === session.user.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Employer workspace</p>
          <h1 className="mt-1 text-4xl text-ink">My projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${projects.length} ${projects.length === 1 ? "brief" : "briefs"} you posted`
              : "Projects could not be loaded."}
          </p>
        </div>
        <Link
          href="/organization"
          className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
        >
          Organization
        </Link>
      </header>

      <div className="mt-4 space-y-3">
        {param(sp.created) === "1" && <Alert tone="success">Project brief created.</Alert>}
        <Alert tone="warning" title="Projects stay in draft">
          The current API has no way to publish a project, so these briefs cannot receive
          proposals yet. They are listed publicly as drafts, and the bidding panel is hidden
          until a project is open.
        </Alert>
      </div>

      <details className="mt-6 rounded-lg border border-border bg-card p-5">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-lg font-semibold text-ink marker:content-none">
          <Plus className="size-5" /> Post a new project brief
        </summary>
        <div className="mt-4">
          <ProjectForm mode="create" />
        </div>
      </details>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState
            title="Projects could not be loaded"
            description={result.message}
            action={
              <Link href="/employer/projects" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : projects.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id}>
                <article className="stub flex flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="eyebrow text-muted-foreground">
                      {humanize(project.projectType)}
                    </p>
                    <StatusStamp status={project.status} />
                  </div>
                  <h2 className="mt-1.5 text-xl leading-tight text-ink">
                    <Link
                      href={`/employer/projects/${project.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {project.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Budget {formatMoney(project.budgetMin, project.currency)}
                    {project.budgetMax ? ` – ${formatMoney(project.budgetMax, project.currency)}` : "+"}
                    {" · "}Deadline {formatDate(project.deadline)}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
                    <span className="font-mono text-muted-foreground">
                      #{project.id.slice(0, 8)}
                    </span>
                    <Link
                      href={`/employer/projects/${project.id}`}
                      className="font-medium text-ink hover:underline"
                    >
                      Manage →
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No project briefs yet"
            description="Post a brief above. It is saved as a draft until the API gains a publish route."
          />
        )}
      </div>
    </div>
  );
}
