import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Application } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { ApplicationCard } from "@/components/seeker/application-card";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { Alert } from "@/components/ui/alert";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const metadata: Metadata = { title: "My applications" };

const STATUSES = [
  { value: undefined, label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/applications");

  const sp = await searchParams;
  const status = param(sp.status);
  const page = pageParam(sp.page);
  const limit = 8;

  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) query.set("status", status);

  const result = await api<Application[]>(`/applications/me?${query.toString()}`, {
    token: session.token,
  });

  const total = result.meta?.total ?? 0;
  const totalPages = result.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));
  const applied = param(sp.applied) === "1";
  const withdrawn = param(sp.withdrawn) === "1";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Job seeker</p>
          <h1 className="mt-1 text-4xl text-ink">My applications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${total} ${total === 1 ? "application" : "applications"}${status ? ` · ${status.toLowerCase()}` : ""}`
              : "Applications could not be loaded."}
          </p>
        </div>
        <Link
          href="/jobs"
          className="text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Find more jobs →
        </Link>
      </header>

      <div className="mt-4 space-y-3">
        {applied && (
          <Alert tone="success">Application submitted. Track its status here.</Alert>
        )}
        {withdrawn && <Alert tone="info">Application withdrawn.</Alert>}
      </div>

      <FilterTabs
        basePath="/applications"
        paramName="status"
        current={status}
        options={STATUSES}
      />

      <div className="mt-5">
        {!result.ok ? (
          result.status === 401 ? (
            <ErrorState
              title="Your session expired"
              description="Log in again to see your applications."
              action={
                <Link
                  href="/login?next=/applications"
                  className="text-sm font-medium text-ink underline"
                >
                  Log in
                </Link>
              }
            />
          ) : (
            <ErrorState
              title="Applications could not be loaded"
              description={result.message}
              action={
                <Link href="/applications" className="text-sm font-medium text-ink underline">
                  Try again
                </Link>
              }
            />
          )
        ) : result.data && result.data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {result.data.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={status ? `No ${status.toLowerCase()} applications` : "No applications yet"}
            description={
              status
                ? "Try another status filter, or clear it to see everything."
                : "When you apply to a job it appears here with its full status history."
            }
            action={
              status ? (
                <Link href="/applications" className="text-sm font-medium text-ink underline">
                  Clear filter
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
          basePath="/applications"
          params={{ status }}
        />
      )}
    </div>
  );
}
