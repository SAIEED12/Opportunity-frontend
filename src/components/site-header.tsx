import Link from "next/link";
import { LogOut } from "lucide-react";

import { logoutAction } from "@/lib/actions/auth";
import { getSession, primaryRole } from "@/lib/session";
import { humanize } from "@/lib/format";

const NAV = [
  { href: "/jobs", label: "Jobs" },
  { href: "/projects", label: "Projects" },
  { href: "/organizations", label: "Organizations" },
];

export async function SiteHeader() {
  const session = await getSession();
  const role = session ? primaryRole(session.user.roles) : null;

  const nav = [
    ...NAV,
    ...(session
      ? [
          ...(role === "JOB_SEEKER"
            ? [
                { href: "/applications", label: "Applications" },
                { href: "/proposals", label: "Proposals" },
              ]
            : []),
          ...(role === "EMPLOYER"
            ? [
                { href: "/employer/jobs", label: "My jobs" },
                { href: "/employer/projects", label: "My projects" },
                { href: "/organization", label: "Organization" },
              ]
            : []),
          ...(role === "ADMIN"
            ? [
                { href: "/admin/users", label: "Users" },
                { href: "/admin/organizations", label: "Admin orgs" },
              ]
            : []),
          { href: "/engagements", label: "Engagements" },
          { href: "/dashboard", label: "Dashboard" },
          { href: "/profile", label: "Profile" },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Opportunity home">
          <span className="grid size-8 place-items-center rounded-[3px] bg-ink font-display text-lg leading-none text-primary-foreground">
            O
          </span>
          <span className="font-display text-xl tracking-wide uppercase text-ink">
            Opportunity
          </span>
          <span aria-hidden className="mt-0.5 size-1.5 rounded-full bg-marigold" />
        </Link>

        <nav className="hidden items-center gap-5 md:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-foreground/80 underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {session ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="grid size-8 place-items-center rounded-full border border-ink/20 bg-accent font-mono text-xs font-semibold text-accent-foreground">
                  {session.user.email.slice(0, 2).toUpperCase()}
                </span>
                <div className="leading-tight">
                  <p className="max-w-40 truncate text-xs font-medium">{session.user.email}</p>
                  <p className="eyebrow text-muted-foreground">{role ? humanize(role) : ""}</p>
                </div>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs transition-colors hover:bg-muted"
                >
                  <LogOut className="size-3.5" />
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium underline-offset-4 hover:underline"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center rounded-md bg-ink px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-ink/90"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
