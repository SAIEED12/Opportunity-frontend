import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize } from "@/lib/format";
import { normalizeJob } from "@/lib/normalize";
import { getSession } from "@/lib/session";
import type { Job } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "My jobs" };

export default async function EmployerJobsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/jobs");

  const sp = await searchParams;
  const status = param(sp.status);
  const result = await api<Job[]>("/jobs/mine", { token: session.token });
  const jobs = (result.data ?? []).map(normalizeJob);
  const visible = status ? jobs.filter((job) => job.status === status) : jobs;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Employer workspace</p>
          <h1 className="mt-1 text-4xl text-ink">My jobs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} across your organizations`
              : "Jobs could not be loaded."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/organization"
            className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
          >
            Organization
          </Link>
          <Link
            href="/employer/jobs/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" /> Post a job
          </Link>
        </div>
      </header>

      <div className="mt-4 space-y-3">
        {param(sp.created) === "1" && <Alert tone="success">Draft created.</Alert>}
        {param(sp.published) === "1" && <Alert tone="success">Job published to the public board.</Alert>}
        {param(sp.deleted) === "1" && <Alert tone="info">Draft deleted.</Alert>}
      </div>

      <FilterTabs
        basePath="/employer/jobs"
        paramName="status"
        current={status}
        options={[
          { value: undefined, label: "All" },
          { value: "DRAFT", label: "Draft" },
          { value: "OPEN", label: "Open" },
          { value: "CLOSED", label: "Closed" },
        ]}
      />

      <div className="mt-5">
        {!result.ok ? (
          <ErrorState
            title="Jobs could not be loaded"
            description={result.message}
            action={
              <Link href="/organization" className="text-sm font-medium text-ink underline">
                Check your organization
              </Link>
            }
          />
        ) : visible.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {visible.map((job) => (
              <li key={job.id}>
                <article className="rounded-lg border border-border bg-card flex flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="eyebrow text-muted-foreground">{humanize(job.jobType)}</p>
                    <StatusBadge status={job.status} />
                  </div>
                  <h2 className="mt-1.5 text-xl leading-tight text-ink">
                    <Link
                      href={`/employer/jobs/${job.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {job.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {job.location} · Closes {formatDate(job.deadline)}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
                    <span className="font-mono text-muted-foreground">
                      #{job.id.slice(0, 8)}
                    </span>
                    <Link
                      href={`/employer/jobs/${job.id}`}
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
            title={status ? `No ${status.toLowerCase()} jobs` : "You have not posted a job yet"}
            description={
              status
                ? "Try another status filter."
                : "Create a draft, review it, and publish when you are ready."
            }
            action={
              <Link href="/employer/jobs/new" className="text-sm font-medium text-ink underline">
                Post a job
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
