import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Building2, BadgeCheck } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Organization } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { verifyOrganizationAction } from "@/lib/actions/admin";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Admin · Organizations" };

export default async function AdminOrganizationsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin/organizations");
  if (!session.user.roles.includes("ADMIN")) redirect("/dashboard?denied=1");

  const sp = await searchParams;
  const result = await api<Organization[]>("/organizations?limit=100");
  const organizations = result.data ?? [];
  const unverified = organizations.filter((organization) => !organization.isVerified).length;
  const error = param(sp.error);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Admin</p>
          <h1 className="mt-1 text-4xl text-ink">Organizations</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${organizations.length} organizations · ${unverified} not verified`
              : "Organizations could not be loaded."}
          </p>
        </div>
        <StatusBadge status="ADMIN" label="Admin only" />
      </header>

      <div className="mt-4 space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {param(sp.verified) === "1" && (
          <Alert tone="success">Organization verified.</Alert>
        )}
        <Alert tone="info">
          Verification marks an organization as trusted. The API only supports approving, so a
          rejected request is not available here.
        </Alert>
      </div>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState title="Organizations could not be loaded" description={result.message} />
        ) : organizations.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {organizations.map((organization) => (
              <li
                key={organization.id}
                className="flex flex-col rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-primary font-display text-lg text-primary-foreground">
                      {organization.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg leading-tight text-ink">
                        {organization.name}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {organization.industry ?? "Organization"} ·{" "}
                        {organization.location ?? "No location"}
                      </p>
                    </div>
                  </div>
                  {organization.isVerified ? (
                    <StatusBadge status="VERIFIED" />
                  ) : (
                    <StatusBadge status="PENDING" label="Not verified" />
                  )}
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground">
                  Created {formatDate(organization.createdAt)} ·{" "}
                  <span className="font-mono">#{organization.id.slice(0, 8)}</span>
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Building2 className="size-3.5" />
                    {organization.isVerified ? "Trusted organization" : "Awaiting verification"}
                  </span>
                  {!organization.isVerified && (
                    <form action={verifyOrganizationAction.bind(null, organization.id)}>
                      <button
                        type="submit"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <BadgeCheck className="size-3.5" /> Verify
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No organizations yet" />
        )}
      </div>
    </div>
  );
}
