import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";

import { api } from "@/lib/api";
import type { Job } from "@/lib/types";
import { humanize } from "@/lib/format";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { JobCard } from "@/components/marketplace/cards";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";
import { Input, Select } from "@/components/ui/input";

export const metadata: Metadata = { title: "Jobs" };
export const revalidate = 30;

const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "TEMPORARY",
  "REMOTE",
];

export default async function JobsPage({ searchParams }: { searchParams: RawSearchParams }) {
  const sp = await searchParams;
  const q = param(sp.q);
  const jobType = param(sp.jobType);
  const location = param(sp.location);
  const page = pageParam(sp.page);
  const limit = 9;

  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (q) query.set("q", q);
  if (jobType) query.set("jobType", jobType);
  if (location) query.set("location", location);

  const result = await api<Job[]>(`/jobs?${query.toString()}`, { revalidate: 30 });
  const total = result.meta?.total ?? 0;
  const totalPages =
    result.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));
  const hasFilters = Boolean(q || jobType || location);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted-foreground">Job board</p>
          <h1 className="mt-1 text-4xl text-ink">Open positions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${total} open ${total === 1 ? "job" : "jobs"}${hasFilters ? " matching your filters" : ""}`
              : "Listings could not be loaded right now."}
          </p>
        </div>
        <Link
          href="/projects"
          className="text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Looking for freelance work?
        </Link>
      </header>

      <form
        action="/jobs"
        className="mt-6 grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto]"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search title, description or organization"
          aria-label="Search jobs"
        />
        <Select name="jobType" defaultValue={jobType ?? ""} aria-label="Job type">
          <option value="">Any job type</option>
          {JOB_TYPES.map((type) => (
            <option key={type} value={type}>
              {humanize(type)}
            </option>
          ))}
        </Select>
        <Input
          name="location"
          defaultValue={location}
          placeholder="Location"
          aria-label="Location"
        />
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <SlidersHorizontal className="size-4" /> Filter
          </button>
          {hasFilters && (
            <Link
              href="/jobs"
              className="rounded-md border border-border px-3 py-2.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState
            title="Jobs could not be loaded"
            description={result.message}
            action={
              <Link href="/jobs" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : result.data && result.data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.data.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={hasFilters ? "No jobs match those filters" : "No open jobs yet"}
            description={
              hasFilters
                ? "Try a shorter keyword, another job type, or clear the location."
                : "Employers have not published any openings. Freelance briefs are on the projects board."
            }
            action={
              hasFilters ? (
                <Link href="/jobs" className="text-sm font-medium text-ink underline">
                  Clear filters
                </Link>
              ) : (
                <Link href="/projects" className="text-sm font-medium text-ink underline">
                  Browse projects
                </Link>
              )
            }
          />
        )}
      </div>

      {result.ok && (
        <Pagination
          className="mt-8"
          page={page}
          totalPages={totalPages}
          total={total}
          basePath="/jobs"
          params={{ q, jobType, location }}
        />
      )}
    </div>
  );
}
