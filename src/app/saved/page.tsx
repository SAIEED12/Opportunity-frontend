import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { SavedOpportunity, SavedOpportunityTargetType } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { SavedCard } from "@/components/saved/saved-card";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Saved" };

const PAGE_SIZE = 9;

export default async function SavedPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/saved");

  const sp = await searchParams;
  const rawType = param(sp.type);
  const targetType: SavedOpportunityTargetType | undefined =
    rawType === "JOB" || rawType === "PROJECT" ? rawType : undefined;
  const page = pageParam(sp.page);

  const query = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (targetType) query.set("targetType", targetType);

  const result = await api<SavedOpportunity[]>(
    `/saved-opportunities?${query.toString()}`,
    { token: session.token },
  );

  const items = result.data ?? [];
  const total = Number(result.meta?.total ?? items.length);
  const totalPages = Number(
    result.meta?.totalPages ?? Math.max(1, Math.ceil(total / PAGE_SIZE)),
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Your work</p>
          <h1 className="mt-1 text-4xl text-ink">Saved opportunities</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${total} saved ${total === 1 ? "opportunity" : "opportunities"}${
                  targetType === "JOB"
                    ? " · jobs"
                    : targetType === "PROJECT"
                      ? " · projects"
                      : ""
                }`
              : "Your saved list could not be loaded."}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href="/jobs"
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            Browse jobs
          </Link>
          <span aria-hidden className="text-border">
            /
          </span>
          <Link
            href="/projects"
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            Browse projects
          </Link>
        </div>
      </header>

      <div className="mt-5">
        <FilterTabs
          basePath="/saved"
          paramName="type"
          ariaLabel="Filter saved opportunities by type"
          current={targetType}
          options={[
            { value: undefined, label: "All" },
            { value: "JOB", label: "Jobs" },
            { value: "PROJECT", label: "Projects" },
          ]}
        />
      </div>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState
            title="Saved opportunities could not be loaded"
            description={result.message}
            action={
              <Link href="/saved" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : items.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <SavedCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              targetType === "JOB"
                ? "No saved jobs yet"
                : targetType === "PROJECT"
                  ? "No saved projects yet"
                  : "Nothing saved yet"
            }
            description={
              targetType === "JOB"
                ? "Save an open job and it will show up here."
                : targetType === "PROJECT"
                  ? "Save an open project brief and it will show up here."
                  : "Use Save on any open job or project and it will wait for you here."
            }
            action={
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/jobs"
                  className="text-sm font-medium text-ink underline"
                >
                  Browse jobs
                </Link>
                <Link
                  href="/projects"
                  className="text-sm font-medium text-ink underline"
                >
                  Browse projects
                </Link>
                {targetType && (
                  <Link
                    href="/saved"
                    className="text-sm font-medium text-muted-foreground underline"
                  >
                    Show all saved
                  </Link>
                )}
              </div>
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
          basePath="/saved"
          params={{ type: targetType }}
        />
      )}
    </div>
  );
}
