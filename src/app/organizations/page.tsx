import type { Metadata } from "next";
import Link from "next/link";

import { api } from "@/lib/api";
import type { Organization } from "@/lib/types";
import { pageParam, type RawSearchParams } from "@/lib/search-params";
import { OrganizationCard } from "@/components/marketplace/cards";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Organizations" };
export const revalidate = 60;

export default async function OrganizationsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const limit = 12;

  const result = await api<Organization[]>(
    `/organizations?page=${page}&limit=${limit}`,
    { revalidate: 60 },
  );
  const total = result.meta?.total ?? 0;
  const totalPages =
    result.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header>
        <p className="eyebrow text-muted-foreground">Directory</p>
        <h1 className="mt-1 text-4xl text-ink">Organizations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {result.ok
            ? `${total} ${total === 1 ? "organization" : "organizations"} posting work`
            : "The directory could not be loaded."}
        </p>
      </header>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState title="Organizations could not be loaded" description={result.message} />
        ) : result.data && result.data.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {result.data.map((organization) => (
              <OrganizationCard key={organization.id} organization={organization} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No organizations yet"
            description="Organizations appear here as soon as an employer creates a profile."
            action={
              <Link href="/register" className="text-sm font-medium text-ink underline">
                Create an employer account
              </Link>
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
          basePath="/organizations"
        />
      )}
    </div>
  );
}
