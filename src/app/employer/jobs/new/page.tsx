import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { getSelectedOrgId, getSession, primaryRole } from "@/lib/session";
import type { Organization } from "@/lib/types";
import { JobForm } from "@/components/employer/job-form";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Post a job" };

export default async function NewJobPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/jobs/new");

  const orgId = await getSelectedOrgId();
  const org = orgId
    ? await api<Organization>(`/organizations/${orgId}`)
    : null;
  const role = primaryRole(session.user.roles);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/employer/jobs" className="hover:text-ink hover:underline">
          My jobs
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-foreground/70">New</span>
      </nav>

      <header className="mt-3 border-b border-border pb-5">
        <h1 className="text-4xl text-ink">Post a job</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Saved as a draft unless you tick &ldquo;Publish immediately&rdquo;.
        </p>
      </header>

      <div className="mt-6 space-y-4">
        {role !== "EMPLOYER" && role !== "ADMIN" && (
          <Alert tone="warning" title="Your session is not an employer session">
            If you just created an organization, log out and back in, then return here.
          </Alert>
        )}

        {!orgId || !org?.ok ? (
          <div className="rounded-lg border border-dashed border-ink/25 bg-card p-6">
            <h2 className="text-xl text-ink">Set up an organization first</h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every job belongs to an organization, and only its owner can post. Create or
              select yours, then come back.
            </p>
            <Link
              href="/organization"
              className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Go to organization
            </Link>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <p className="eyebrow text-muted-foreground">Posting under</p>
            <p className="mt-0.5 text-lg text-ink">{org.data?.name}</p>
            <div className="mt-4">
              <JobForm mode="create" orgId={orgId} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
