import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";

import { api } from "@/lib/api";
import type { Project } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { ProjectCard } from "@/components/marketplace/cards";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";
import { Input, Select } from "@/components/ui/input";

export const metadata: Metadata = { title: "Freelance projects" };
export const revalidate = 30;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const sp = await searchParams;
  const q = param(sp.q);
  const pricingType = param(sp.pricingType);
  const minBudget = param(sp.minBudget);
  const maxBudget = param(sp.maxBudget);
  const page = pageParam(sp.page);
  const limit = 9;

  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status: "OPEN",
  });
  if (q) query.set("q", q);
  if (pricingType) query.set("pricingType", pricingType);
  if (minBudget) query.set("minBudget", minBudget);
  if (maxBudget) query.set("maxBudget", maxBudget);

  const result = await api<Project[]>(`/projects?${query.toString()}`, {
    revalidate: 30,
  });
  const total = result.meta?.total ?? 0;
  const totalPages =
    result.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));
  const hasFilters = Boolean(q || pricingType || minBudget || maxBudget);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted-foreground">Freelance board</p>
          <h1 className="mt-1 text-4xl text-ink">Project briefs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${total} ${total === 1 ? "brief" : "briefs"}${hasFilters ? " matching your filters" : " from clients"}`
              : "Briefs could not be loaded right now."}
          </p>
        </div>
        <Link
          href="/jobs"
          className="text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Looking for a full-time role?
        </Link>
      </header>

      <form
        action="/projects"
        className="mt-6 grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_0.7fr_0.7fr_auto]"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search title or description"
          aria-label="Search projects"
        />
        <Select name="pricingType" defaultValue={pricingType ?? ""} aria-label="Pricing type">
          <option value="">Any pricing</option>
          <option value="FIXED_PRICE">Fixed price</option>
          <option value="HOURLY">Hourly</option>
        </Select>
        <Input
          name="minBudget"
          type="number"
          min="0"
          defaultValue={minBudget}
          placeholder="Min budget"
          aria-label="Minimum budget"
        />
        <Input
          name="maxBudget"
          type="number"
          min="0"
          defaultValue={maxBudget}
          placeholder="Max budget"
          aria-label="Maximum budget"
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
              href="/projects"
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
            title="Projects could not be loaded"
            description={result.message}
            action={
              <Link href="/projects" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : result.data && result.data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.data.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={hasFilters ? "No briefs match those filters" : "No open briefs yet"}
            description={
              hasFilters
                ? "Widen the budget range or clear the pricing type."
                : "Clients have not published a project yet. Check the job board meanwhile."
            }
            action={
              hasFilters ? (
                <Link href="/projects" className="text-sm font-medium text-ink underline">
                  Clear filters
                </Link>
              ) : (
                <Link href="/jobs" className="text-sm font-medium text-ink underline">
                  Browse jobs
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
          basePath="/projects"
          params={{ q, pricingType, minBudget, maxBudget }}
        />
      )}
    </div>
  );
}
