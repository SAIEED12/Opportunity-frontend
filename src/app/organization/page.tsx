import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, Globe, MapPin } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize } from "@/lib/format";
import { getSelectedOrgId, getSession, primaryRole } from "@/lib/session";
import type { Organization, VerificationRequest } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { forgetOrganizationAction } from "@/lib/actions/organization";
import { logoutAction } from "@/lib/actions/auth";
import { OrganizationForm } from "@/components/organization/organization-form";
import { OrganizationPicker } from "@/components/organization/organization-picker";
import { RequestVerification } from "@/components/organization/request-verification";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Organization" };

export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/organization");

  const sp = await searchParams;
  const justCreated = param(sp.created) === "1";
  const justSelected = param(sp.selected) === "1";
  const orgId = await getSelectedOrgId();
  const role = primaryRole(session.user.roles);

  const [orgList, orgResult, verificationResult] = await Promise.all([
    api<Organization[]>("/organizations?limit=100"),
    orgId ? api<Organization>(`/organizations/${orgId}`) : Promise.resolve(null),
    orgId
      ? api<VerificationRequest>(`/organizations/${orgId}/verification`, {
          token: session.token,
        })
      : Promise.resolve(null),
  ]);

  const org = orgResult?.ok ? orgResult.data : null;
  const orgMissing = orgResult?.status === 404;
  const notOwner = verificationResult?.status === 403;
  const verification = verificationResult?.ok ? verificationResult.data : null;
  const staleRole = Boolean(org) && role !== "EMPLOYER" && role !== "ADMIN";
  const canRequestVerification =
    Boolean(org) &&
    !org?.isVerified &&
    (!verification || verification.status === "REJECTED");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Employer workspace</p>
          <h1 className="mt-1 text-4xl text-ink">Organization</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Jobs are posted under an organization, and only its owner can publish them.
          </p>
        </div>
        <StatusBadge status={role} label={humanize(role)} />
      </header>

      <div className="mt-4 space-y-3">
        {justCreated && <Alert tone="success">Organization created.</Alert>}
        {justSelected && <Alert tone="success">Organization selected.</Alert>}
        {orgMissing && (
          <Alert tone="warning" title="That organization no longer exists">
            It may have been deleted. Choose another organization below.
          </Alert>
        )}
        {notOwner && (
          <Alert tone="warning" title="You are not the owner">
            Only an organization&apos;s owner can manage its jobs and projects. Choose a
            different organization.
          </Alert>
        )}
        {staleRole && (
          <Alert tone="warning" title="Log in again to unlock employer tools">
            Creating an organization upgrades your account to EMPLOYER in the database, but
            your current session still carries the old role. Log out and back in, then return
            here.
            <form action={logoutAction} className="mt-2">
              <button
                type="submit"
                className="rounded-md border border-current/30 px-3 py-1.5 text-xs font-medium hover:bg-current/10"
              >
                Log out
              </button>
            </form>
          </Alert>
        )}
      </div>

      {org ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <aside className="space-y-4">
            <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-[3px] bg-primary font-display text-xl text-primary-foreground">
                  {org.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-2xl leading-tight text-ink">{org.name}</h2>
                  <p className="eyebrow mt-0.5 text-muted-foreground">
                    {org.industry ?? "Organization"}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                  <dt className="sr-only">Location</dt>
                  <MapPin className="size-3.5 text-muted-foreground" aria-hidden />
                  <dd className="text-muted-foreground">{org.location ?? "Location not set"}</dd>
                </div>
                <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                  <dt className="sr-only">Website</dt>
                  <Globe className="size-3.5 text-muted-foreground" aria-hidden />
                  <dd className="truncate">
                    {org.website ? (
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-ink underline-offset-4 hover:underline"
                      >
                        {org.website}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">Website not set</span>
                    )}
                  </dd>
                </div>
                <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                  <dt className="sr-only">Created</dt>
                  <Building2 className="size-3.5 text-muted-foreground" aria-hidden />
                  <dd className="text-muted-foreground">
                    Created {formatDate(org.createdAt)}
                  </dd>
                </div>
              </dl>

              {org.description && (
                <p className="mt-3 border-t border-dashed border-border pt-3 text-sm leading-relaxed text-foreground/75">
                  {org.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-border pt-3">
                <Link
                  href="/employer/jobs"
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Manage jobs
                </Link>
                <Link
                  href="/employer/projects"
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  Manage projects
                </Link>
                <form action={forgetOrganizationAction} className="ml-auto">
                  <button
                    type="submit"
                    className="text-xs text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
                  >
                    Switch organization
                  </button>
                </form>
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl text-ink">Verification</h2>
                {org.isVerified ? (
                  <StatusBadge status="VERIFIED" />
                ) : verification ? (
                  <StatusBadge status={verification.status} />
                ) : (
                  <StatusBadge status="PENDING" label="Not requested" />
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {org.isVerified
                  ? "An admin has verified this organization. Its jobs and projects show a verified badge."
                  : verification
                    ? `Latest request ${verification.status.toLowerCase()} on ${formatDate(verification.createdAt)}. An admin decides from the dashboard.`
                    : "Ask an admin to verify your organization so employers and seekers can trust it."}
              </p>
              {canRequestVerification && (
                <div className="mt-3">
                  <RequestVerification orgId={org.id} />
                </div>
              )}
            </section>
          </aside>

          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Edit organization</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Changes are public on the organizations directory.
            </p>
            <div className="mt-4">
              <OrganizationForm
                mode="update"
                orgId={org.id}
                defaults={{
                  name: org.name,
                  description: org.description ?? "",
                  website: org.website ?? "",
                  logo: org.logo ?? "",
                  industry: org.industry ?? "",
                  location: org.location ?? "",
                }}
              />
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Create an organization</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              You become its owner. Posting jobs needs this.
            </p>
            <div className="mt-4">
              <OrganizationForm mode="create" />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-xl text-ink">Already have one?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick the organization you own to manage its jobs and projects.
            </p>
            <div className="mt-4">
              <OrganizationPicker organizations={orgList.data ?? []} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
