import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { formatDate, humanize } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { Application, Job, Organization, Project, Proposal } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Dashboard" };

interface MeResponse {
  user?: { id: string; email: string; roles: string[] };
}

interface StatCard {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const sp = await searchParams;
  const denied = param(sp.denied) === "1";
  const role = primaryRole(session.user.roles);

  const me = await api<MeResponse>("/auth/me", { token: session.token });

  let stats: StatCard[] = [];
  if (role === "ADMIN") {
    const [users, organizations] = await Promise.all([
      api<unknown[]>("/users?limit=1", { token: session.token }),
      api<Organization[]>("/organizations?limit=1"),
    ]);
    stats = [
      { label: "Registered users", value: users.meta?.total ?? "—", href: "/admin/users" },
      { label: "Organizations", value: organizations.meta?.total ?? "—", href: "/admin/organizations" },
    ];
  } else if (role === "EMPLOYER") {
    const [jobs, projects] = await Promise.all([
      api<Job[]>("/jobs/mine", { token: session.token }),
      api<Project[]>("/projects?limit=100"),
    ]);
    const mine = (projects.data ?? []).filter((project) => project.client?.id === session.user.id);
    stats = [
      { label: "Jobs you posted", value: jobs.data?.length ?? 0, href: "/employer/jobs" },
      { label: "Projects you posted", value: mine.length, href: "/employer/projects" },
    ];
  } else {
    const [applications, proposals] = await Promise.all([
      api<Application[]>("/applications/me", { token: session.token }),
      api<Proposal[]>("/proposals/me", { token: session.token }),
    ]);
    stats = [
      { label: "Applications", value: applications.data?.length ?? 0, href: "/applications" },
      { label: "Proposals sent", value: proposals.data?.length ?? 0, href: "/proposals" },
    ];
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {denied && (
        <Alert tone="warning" className="mb-6">
          That page is restricted to another role. You were sent back to your dashboard.
        </Alert>
      )}

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Dashboard</p>
          <h1 className="mt-1 text-4xl text-ink">
            {session.user.email.split("@")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {session.user.email}
          </p>
        </div>
        <StatusBadge status={role} label={humanize(role)} />
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-5">
            <p className="eyebrow text-muted-foreground">{stat.label}</p>
            <p className="mt-1 font-display text-4xl text-ink">{stat.value}</p>
            {stat.href && (
              <Link
                href={stat.href}
                className="mt-1 inline-block text-xs font-medium text-ink underline-offset-4 hover:underline"
              >
                Open board →
              </Link>
            )}
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-xl text-ink">Account</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4 border-b border-dashed border-border pb-2">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-mono text-xs">{session.user.email}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-dashed border-border pb-2">
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-mono text-xs">{role}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Session valid until</dt>
              <dd className="font-mono text-xs">{formatDate(new Date(session.exp * 1000))}</dd>
            </div>
          </dl>
          {!me.ok && (
            <p className="mt-3 text-xs text-crimson">
              The API did not confirm this session: {me.message}
            </p>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-xl text-ink">What you can do now</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
              <span>Browse open jobs</span>
              <Link href="/jobs" className="font-medium text-ink hover:underline">/jobs →</Link>
            </li>
            <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
              <span>Browse freelance briefs</span>
              <Link href="/projects" className="font-medium text-ink hover:underline">/projects →</Link>
            </li>
            <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
              <span>Edit your profile</span>
              <Link href="/profile" className="font-medium text-ink hover:underline">/profile →</Link>
            </li>
            <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
              <span>Manage an organization</span>
              <Link href="/organization" className="font-medium text-ink hover:underline">/organization →</Link>
            </li>
            <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
              <span>Open your engagements</span>
              <Link href="/engagements" className="font-medium text-ink hover:underline">/engagements →</Link>
            </li>
            {role === "ADMIN" && (
              <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                <span>Administer users</span>
                <Link href="/admin/users" className="font-medium text-ink hover:underline">/admin/users →</Link>
              </li>
            )}
            {role === "ADMIN" && (
              <li className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                <span>Verify organizations</span>
                <Link href="/admin/organizations" className="font-medium text-ink hover:underline">/admin/organizations →</Link>
              </li>
            )}
            <li className="flex justify-between gap-3">
              <span>See organizations</span>
              <Link href="/organizations" className="font-medium text-ink hover:underline">/organizations →</Link>
            </li>
          </ul>
          <p className="mt-4 rounded-md bg-secondary px-3 py-2 text-xs leading-relaxed text-secondary-foreground">
            Signed-in work lives under the header links: seeker applications and proposals,
            the employer workspace, engagements, and admin tools.
          </p>
        </section>
      </div>
    </div>
  );
}
