import Link from "next/link";
import { ArrowRight, FileText, Search, Send } from "lucide-react";

import { api } from "@/lib/api";
import type { Job, Organization, Project } from "@/lib/types";
import {
  JobCard,
  OrganizationCard,
  ProjectCard,
} from "@/components/marketplace/cards";
import { EmptyState } from "@/components/ui/states";

export const revalidate = 30;

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <dd className="font-display text-3xl leading-none text-ink">{value}</dd>
      <dt className="eyebrow mt-1 text-muted-foreground">{label}</dt>
    </div>
  );
}

const STEPS = [
  {
    icon: Search,
    title: "Find work",
    body: "Filter jobs by type and location, or freelance briefs by budget. Everything is in one board.",
  },
  {
    icon: Send,
    title: "Apply or bid",
    body: "Submit an application or a proposal once, with your resume link and cover letter.",
  },
  {
    icon: FileText,
    title: "Track it",
    body: "Every submission keeps a status history, so you always know what was reviewed or accepted.",
  },
];

export default async function HomePage() {
  const [jobs, projects, organizations] = await Promise.all([
    api<Job[]>("/jobs?limit=3", { revalidate: 30 }),
    api<Project[]>("/projects?limit=3&status=OPEN", { revalidate: 30 }),
    api<Organization[]>("/organizations?limit=4", { revalidate: 60 }),
  ]);

  const jobCount = jobs.meta?.total ?? jobs.data?.length ?? 0;
  const projectCount = projects.meta?.total ?? projects.data?.length ?? 0;
  const orgCount = organizations.meta?.total ?? organizations.data?.length ?? 0;

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="grid-paper absolute inset-0" />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="eyebrow flex items-center gap-2 text-ink/70">
              <span aria-hidden className="inline-block h-px w-8 bg-marigold" />
              Jobs &amp; freelance work · Bangladesh
            </p>
            <h1 className="mt-4 text-5xl leading-[0.95] text-ink sm:text-6xl lg:text-7xl">
              One platform,
              <br />
              endless possibilities.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/75">
              Find a job, hire a freelancer, or post your first brief. Opportunity keeps
              vacancies, projects and applications on one board instead of scattered
              across group chats and personal networks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-ink/90"
              >
                Browse jobs <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/projects"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-ink/25 bg-card px-5 text-sm font-medium text-ink transition-colors hover:bg-muted"
              >
                See freelance briefs
              </Link>
            </div>
          </div>

          <aside className="self-center rounded-lg border border-ink/15 bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-border pb-3">
              <p className="eyebrow text-muted-foreground">Today on the board</p>
              <span className="stamp text-ink">
                <span aria-hidden className="size-1.5 rounded-full bg-current" /> Live
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3">
              <Stat label="Open jobs" value={jobCount} />
              <Stat label="Briefs" value={projectCount} />
              <Stat label="Orgs" value={orgCount} />
            </dl>
            <p className="mt-4 border-t border-dashed border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              Counts come from the live API. Guests can read everything; applying needs an
              account.
            </p>
          </aside>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted-foreground">Latest openings</p>
            <h2 className="mt-1 text-3xl text-ink">Jobs hiring now</h2>
          </div>
          <Link
            href="/jobs"
            className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
          >
            All jobs <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-5">
          {jobs.ok && jobs.data && jobs.data.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {jobs.data.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={jobs.ok ? "No open jobs yet" : "The job board is unavailable"}
              description={
                jobs.ok
                  ? "Employers have not published anything yet. Check the projects board, or come back soon."
                  : jobs.message
              }
              action={
                <Link href="/projects" className="text-sm font-medium text-ink underline">
                  Browse freelance briefs
                </Link>
              }
            />
          )}
        </div>
      </section>

      <section className="border-y border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">Freelance briefs</p>
              <h2 className="mt-1 text-3xl text-ink">Projects open for proposals</h2>
            </div>
            <Link
              href="/projects"
              className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              All projects <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-5">
            {projects.ok && projects.data && projects.data.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {projects.data.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <EmptyState
                title={projects.ok ? "No open briefs yet" : "Projects are unavailable"}
                description={
                  projects.ok
                    ? "No client has published a project yet. Jobs are still browsable."
                    : projects.message
                }
                action={
                  <Link href="/jobs" className="text-sm font-medium text-ink underline">
                    Browse jobs
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <p className="eyebrow text-muted-foreground">How it works</p>
        <h2 className="mt-1 text-3xl text-ink">From browsing to a decision</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <step.icon className="size-5 text-ink" aria-hidden />
                <span className="font-mono text-xs text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-3 text-xl text-ink">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {organizations.ok && organizations.data && organizations.data.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">Organizations</p>
              <h2 className="mt-1 text-3xl text-ink">Who is posting</h2>
            </div>
            <Link
              href="/organizations"
              className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              All organizations <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {organizations.data.map((organization) => (
              <OrganizationCard key={organization.id} organization={organization} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4 pb-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-lg bg-ink px-6 py-8 text-primary-foreground sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow text-marigold">Start today</p>
            <h2 className="mt-1 text-3xl text-primary-foreground">
              Post a job, or find your next one.
            </h2>
            <p className="mt-1 max-w-xl text-sm text-primary-foreground/75">
              Create an account as a job seeker or an employer. It takes a minute.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href="/register"
              className="inline-flex h-10 items-center rounded-md bg-marigold px-4 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-md border border-primary-foreground/30 px-4 text-sm font-medium transition-colors hover:bg-primary-foreground/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
