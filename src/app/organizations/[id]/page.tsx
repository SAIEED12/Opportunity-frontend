import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Globe2,
  MapPin,
} from "lucide-react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { pageParam, type RawSearchParams } from "@/lib/search-params";
import type { Job, Organization } from "@/lib/types";
import { CompanyMark } from "@/components/marketplace/company-mark";
import { JobCard } from "@/components/marketplace/cards";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";

export const revalidate = 60;

const JOBS_PER_PAGE = 6;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await api<Organization>(`/organizations/${id}`, {
    revalidate: 60,
  });
  return { title: result.ok && result.data ? result.data.name : "Organization" };
}

/** Only http(s) links are rendered, so an API value cannot become a script URL. */
function websiteDetails(
  value: string | null,
): { href: string; label: string } | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return {
      href: url.toString(),
      label: url.hostname.replace(/^www\./, ""),
    };
  } catch {
    return null;
  }
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3 border-t border-dashed border-border pt-3 first:border-t-0 first:pt-0">
      <span className="mt-0.5 text-muted-foreground" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="eyebrow text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm text-foreground/80">{children}</dd>
      </div>
    </div>
  );
}

export default async function OrganizationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: RawSearchParams;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const page = pageParam(sp.page);

  const jobsQuery = new URLSearchParams({
    organizationId: id,
    page: String(page),
    limit: String(JOBS_PER_PAGE),
  });

  const [organizationResult, jobsResult] = await Promise.all([
    api<Organization>(`/organizations/${id}`, { revalidate: 60 }),
    api<Job[]>(`/jobs?${jobsQuery.toString()}`, { revalidate: 60 }),
  ]);

  if (organizationResult.status === 404) notFound();

  if (!organizationResult.ok || !organizationResult.data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Organization could not be loaded"
          description={organizationResult.message}
          action={
            <Link
              href="/organizations"
              className="text-sm font-medium text-ink underline"
            >
              Back to the directory
            </Link>
          }
        />
      </div>
    );
  }

  const organization = organizationResult.data;
  const jobs = jobsResult.ok ? (jobsResult.data ?? []) : [];
  const totalJobs = jobsResult.meta?.total ?? 0;
  const totalPages =
    jobsResult.meta?.totalPages ??
    Math.max(1, Math.ceil(totalJobs / JOBS_PER_PAGE));
  const website = websiteDetails(organization.website);
  const roleCount = `${totalJobs} open ${totalJobs === 1 ? "role" : "roles"}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/organizations" className="hover:text-ink hover:underline">
          Organizations
        </Link>
        <span aria-hidden className="mx-2">
          /
        </span>
        <span className="text-foreground/70">{organization.name}</span>
      </nav>

      <header className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
        <div className="grid-paper border-b border-border px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <CompanyMark
              name={organization.name}
              logo={organization.logo}
              className="size-16 rounded-lg text-xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="eyebrow text-muted-foreground">
                  Organization profile
                </p>
                <StatusBadge
                  status={organization.isVerified ? "VERIFIED" : "UNVERIFIED"}
                  label={organization.isVerified ? undefined : "Unverified"}
                />
              </div>
              <h1 className="mt-2 text-4xl leading-tight text-ink">
                {organization.name}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-4" aria-hidden />
                  {organization.industry ?? "Industry not listed"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden />
                  {organization.location ?? "Location not listed"}
                </span>
              </p>
            </div>
            {website && (
              <a
                href={website.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 shrink-0 items-center gap-1.5 self-start rounded-md border border-border bg-card px-4 text-sm font-medium text-ink transition-colors hover:bg-muted"
              >
                <Globe2 className="size-4" aria-hidden />
                {website.label}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 px-6 py-4 sm:px-8">
          <a
            href="#open-roles"
            className="inline-flex h-11 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            View open roles
            {jobsResult.ok && (
              <span className="font-mono text-xs opacity-80">({totalJobs})</span>
            )}
            <ArrowRight className="size-4" aria-hidden />
          </a>
          <Link
            href="/organizations"
            className="inline-flex h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-ink transition-colors hover:bg-muted"
          >
            Back to directory
          </Link>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section id="open-roles" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-muted-foreground">Careers</p>
                <h2 className="mt-1 text-2xl text-ink">Open roles</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {jobsResult.ok
                    ? `${roleCount} at ${organization.name}`
                    : "Roles could not be loaded right now."}
                </p>
              </div>
              <Link
                href="/jobs"
                className="text-sm font-medium text-ink underline-offset-4 hover:underline"
              >
                Browse all jobs →
              </Link>
            </div>

            <div className="mt-4">
              {!jobsResult.ok ? (
                <ErrorState
                  title="Open roles could not be loaded"
                  description={jobsResult.message}
                  action={
                    <Link
                      href={`/organizations/${organization.id}`}
                      className="text-sm font-medium text-ink underline"
                    >
                      Try again
                    </Link>
                  }
                />
              ) : jobs.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {jobs.map((job) => (
                    <JobCard key={job.id} job={job} showOrganization={false} />
                  ))}
                </div>
              ) : totalJobs > 0 ? (
                <EmptyState
                  title="No roles on this page"
                  description="The page number is past the end of this organization's open roles."
                  action={
                    <Link
                      href={`/organizations/${organization.id}`}
                      className="text-sm font-medium text-ink underline"
                    >
                      Back to the first page
                    </Link>
                  }
                />
              ) : (
                <EmptyState
                  title="No open roles right now"
                  description={`${organization.name} has no published openings. New roles will appear here when they are posted.`}
                  action={
                    <Link
                      href="/jobs"
                      className="text-sm font-medium text-ink underline"
                    >
                      Browse all open jobs
                    </Link>
                  }
                />
              )}
            </div>

            {jobsResult.ok && jobs.length > 0 && (
              <Pagination
                className="mt-6"
                page={page}
                totalPages={totalPages}
                total={totalJobs}
                basePath={`/organizations/${organization.id}`}
              />
            )}
          </section>

          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">About</h2>
            <p className="measure mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
              {organization.description ??
                `${organization.name} has not added a description yet.`}
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">At a glance</h2>
            <dl className="mt-4 space-y-3">
              <Fact
                icon={<Building2 className="size-4" />}
                label="Industry"
              >
                {organization.industry ?? "Not listed"}
              </Fact>
              <Fact icon={<MapPin className="size-4" />} label="Location">
                {organization.location ?? "Not listed"}
              </Fact>
              <Fact icon={<Globe2 className="size-4" />} label="Website">
                {website ? (
                  <a
                    href={website.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {website.label}
                    <ArrowUpRight className="size-3" aria-hidden />
                  </a>
                ) : (
                  "Not listed"
                )}
              </Fact>
              <Fact
                icon={<CalendarDays className="size-4" />}
                label="On Opportunity since"
              >
                {formatDate(organization.createdAt)}
              </Fact>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
