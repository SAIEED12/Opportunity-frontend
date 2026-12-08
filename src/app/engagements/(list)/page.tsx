import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Handshake } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Engagement, Project } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Engagements" };

export default async function EngagementsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/engagements");

  const sp = await searchParams;
  const status = param(sp.status);

  const result = await api<Engagement[]>("/engagements", { token: session.token });
  const engagements = result.data ?? [];

  // Titles live on the public project resource, so enrich in parallel.
  const projectIds = [...new Set(engagements.map((engagement) => engagement.projectId))];
  const projectResults = await Promise.all(
    projectIds.map((id) => api<Project>(`/projects/${id}`)),
  );
  const titles = new Map<string, string>();
  projectIds.forEach((id, index) => {
    const project = projectResults[index];
    if (project.ok && project.data?.title) titles.set(id, project.data.title);
  });

  const visible = status
    ? engagements.filter((engagement) => engagement.status === status)
    : engagements;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Workspace</p>
          <h1 className="mt-1 text-4xl text-ink">Engagements</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${engagements.length} ${engagements.length === 1 ? "engagement" : "engagements"} where you are the client or the freelancer`
              : "Engagements could not be loaded."}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Dashboard →
        </Link>
      </header>

      <div className="mt-4">
        <Alert tone="info">
          Engagements start when a client accepts a proposal. Terms, milestones and reviews
          are managed inside each one.
        </Alert>
      </div>

      <div className="mt-5">
        <FilterTabs
          basePath="/engagements"
          paramName="status"
          current={status}
          options={[
            { value: undefined, label: "All" },
            { value: "ACTIVE", label: "Active" },
            { value: "COMPLETED", label: "Completed" },
            { value: "CANCELLED", label: "Cancelled" },
          ]}
        />
      </div>

      <div className="mt-5">
        {!result.ok ? (
          <ErrorState title="Engagements could not be loaded" description={result.message} />
        ) : visible.length > 0 ? (
          <ul className="space-y-3">
            {visible.map((engagement) => {
              const isClient = engagement.clientUserId === session.user.id;
              const counterpart = isClient
                ? engagement.freelancerUserId
                : engagement.clientUserId;
              return (
                <li key={engagement.id}>
                  <article className="rounded-lg border border-border bg-card p-4 shadow-sm transition-colors hover:border-ink/30">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="eyebrow text-muted-foreground">
                          {isClient ? "You are the client" : "You are the freelancer"}
                        </p>
                        <h2 className="mt-0.5 truncate text-xl leading-tight text-ink">
                          <Link
                            href={`/engagements/${engagement.id}`}
                            className="underline-offset-4 hover:underline"
                          >
                            {titles.get(engagement.projectId) ??
                              `Project #${engagement.projectId.slice(0, 8)}`}
                          </Link>
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          With{" "}
                          <span className="font-mono">
                            {isClient ? "Freelancer" : "Client"} #{counterpart.slice(0, 8)}
                          </span>{" "}
                          · Started {formatDate(engagement.startedAt)}
                        </p>
                      </div>
                      <StatusBadge status={engagement.status} />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Handshake className="size-3.5" aria-hidden />
                        {engagement.agreedTerms
                          ? "Terms recorded"
                          : "No terms recorded yet"}
                      </span>
                      <Link
                        href={`/engagements/${engagement.id}`}
                        className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
                      >
                        Open <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title={status ? `No ${humanize(status).toLowerCase()} engagements` : "No engagements yet"}
            description={
              status
                ? "Try another status filter."
                : "When a client accepts a proposal you are part of, the engagement appears here."
            }
            action={
              <Link href="/proposals" className="text-sm font-medium text-ink underline">
                See your proposals
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
