import Link from "next/link";

const linkClasses =
  "block font-medium text-primary-foreground/75 transition-colors hover:text-primary-foreground hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t-2 border-marigold bg-ink text-primary-foreground">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 font-display text-xl tracking-tight text-marigold font-bold">
            Opportunity
            <span aria-hidden className="mt-0.5 size-1.5 rounded-full bg-marigold" />
          </p>
          <p className="mt-1 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            One platform for jobs and freelance work worldwide.
          </p>
        </div>
        <nav aria-label="Browse" className="space-y-2 text-sm">
          <p className="eyebrow text-marigold font-bold">Browse</p>
          <Link href="/jobs" className={linkClasses}>Jobs</Link>
          <Link href="/projects" className={linkClasses}>Freelance projects</Link>
          <Link href="/organizations" className={linkClasses}>Organizations</Link>
        </nav>
        <nav aria-label="Account" className="space-y-2 text-sm">
          <p className="eyebrow text-marigold font-bold">Account</p>
          <Link href="/login" className={linkClasses}>Log in</Link>
          <Link href="/register" className={linkClasses}>Create an account</Link>
          <Link href="/dashboard" className={linkClasses}>Dashboard</Link>
        </nav>
      </div>
    </footer>
  );
}
