import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, Search, Send } from "lucide-react";

import { api } from "@/lib/api";
import type { Job, Organization, Project } from "@/lib/types";
import {
  JobCard,
  OrganizationCard,
  ProjectCard,
} from "@/components/marketplace/cards";
import { CompanyMark } from "@/components/marketplace/company-mark";
import { HeroSearch } from "@/components/home/hero-search";
import { BoardStats } from "@/components/home/board-stats";
import { EmptyState } from "@/components/ui/states";

export const revalidate = 30;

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
  const boardOk = jobs.ok && projects.ok && organizations.ok;
  const orgs = organizations.data ?? [];

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden
          className="grid-paper absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:py-28">
          <div>
            <p className="eyebrow flex items-center gap-2 text-ink/70">
              <span aria-hidden className="inline-block h-px w-8 bg-marigold" />
              Jobs &amp; freelance work · Worldwide
            </p>
            <h1 className="mt-5 text-hero text-ink">
              One platform,
              <br />
              <span className="relative inline-block">
                endless possibilities.
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-1 h-1.5 rounded-full bg-marigold/70"
                />
              </span>
            </h1>
            <p className="measure mt-6 text-body text-foreground/75">
              Find a job, hire a freelancer, or post your first brief. Opportunity keeps
              vacancies, projects and applications on one board instead of scattered
              across group chats and personal networks.
            </p>

            <HeroSearch />

            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 bg-card px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-muted active:translate-y-px"
              >
                Browse jobs <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/projects"
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink underline-offset-4 transition-colors duration-150 hover:bg-muted hover:underline"
              >
                See freelance briefs
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {orgs.length > 0 && (
                <div className="flex -space-x-2" aria-hidden>
                  {orgs.map((organization) => (
                    <span
                      key={organization.id}
                      className="overflow-hidden rounded-full ring-2 ring-background"
                    >
                      <CompanyMark
                        name={organization.name}
                        logo={organization.logo}
                        className="size-9"
                      />
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs leading-relaxed text-muted-foreground">
                Free for job seekers
                {orgCount > 0
                  ? ` · ${orgCount} ${orgCount === 1 ? "organization" : "organizations"} on the board`
                  : " · Browse without an account"}
              </p>
            </div>
          </div>

          <div className="relative flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border shadow-panel sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/img/hero-team.jpg"
                alt="A team collaborating around a table with laptops"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative z-10 -mt-16 px-4 sm:px-6">
              <BoardStats
                jobs={jobCount}
                projects={projectCount}
                organizations={orgCount}
                ok={boardOk}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-moss/25 bg-moss/5">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">Latest openings</p>
              <h2 className="mt-1.5 text-h2 text-ink">Jobs hiring now</h2>
            </div>
            <Link
              href="/jobs"
              className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              All jobs <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6">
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
        </div>
      </section>

      <section className="border-y border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">Freelance briefs</p>
              <h2 className="mt-1.5 text-h2 text-ink">Projects open for proposals</h2>
            </div>
            <Link
              href="/projects"
              className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              All projects <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6">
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

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <p className="eyebrow text-muted-foreground">How it works</p>
        <h2 className="mt-1.5 text-h2 text-ink">From browsing to a decision</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="card-lift rounded-lg border border-border bg-card p-6 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <step.icon className="size-5 text-ink" aria-hidden />
                <span className="font-mono text-xs text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-3 text-h3 text-ink">{step.title}</h3>
              <p className="mt-1.5 text-small text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {organizations.ok && organizations.data && organizations.data.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">Organizations</p>
              <h2 className="mt-1.5 text-h2 text-ink">Who is posting</h2>
            </div>
            <Link
              href="/organizations"
              className="hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline sm:inline-flex"
            >
              All organizations <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {organizations.data.map((organization) => (
              <OrganizationCard key={organization.id} organization={organization} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg bg-primary px-6 py-8 text-primary-foreground shadow-panel sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="eyebrow text-marigold">Start today</p>
            <h2 className="mt-1.5 text-h2 text-primary-foreground">
              Post a job, or find your next one.
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-primary-foreground/75">
              Create an account as a job seeker or an employer. It takes a minute.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/register"
              className="inline-flex h-11 items-center rounded-full bg-marigold px-5 text-sm font-semibold text-ink-fixed transition-opacity duration-150 hover:opacity-90 active:translate-y-px"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-full border border-primary-foreground/30 px-5 text-sm font-medium transition-colors duration-150 hover:bg-primary-foreground/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
