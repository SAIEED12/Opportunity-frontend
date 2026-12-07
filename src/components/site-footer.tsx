import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg uppercase tracking-wide text-ink">Opportunity</p>
          <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">
            One platform for jobs and freelance work in Bangladesh. Built for CSC4161,
            Advanced Programming in Web Technology.
          </p>
        </div>
        <nav aria-label="Browse" className="space-y-2 text-sm">
          <p className="eyebrow text-muted-foreground">Browse</p>
          <Link href="/jobs" className="block hover:underline">Jobs</Link>
          <Link href="/projects" className="block hover:underline">Freelance projects</Link>
          <Link href="/organizations" className="block hover:underline">Organizations</Link>
        </nav>
        <nav aria-label="Account" className="space-y-2 text-sm">
          <p className="eyebrow text-muted-foreground">Account</p>
          <Link href="/login" className="block hover:underline">Log in</Link>
          <Link href="/register" className="block hover:underline">Create an account</Link>
          <Link href="/dashboard" className="block hover:underline">Dashboard</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <p className="eyebrow text-muted-foreground">Group 05 · Section B · Fall 2026</p>
          <p className="eyebrow text-muted-foreground">Next.js + NestJS + PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
