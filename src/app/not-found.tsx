import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="eyebrow text-muted-foreground">404 Â· Not found</p>
      <h1 className="mt-2 text-5xl text-ink">This page is not on the board.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        The listing may have been closed, removed, or the link is wrong. Open listings are
        always visible from the boards below.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/jobs" className="inline-flex h-11 items-center rounded-full bg-primary px-5 font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90">
          Browse jobs
        </Link>
        <Link href="/projects" className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 font-medium transition-colors duration-150 hover:bg-muted">
          Browse projects
        </Link>
        <Link href="/" className="inline-flex h-11 items-center rounded-full px-4 font-medium underline-offset-4 transition-colors duration-150 hover:bg-muted hover:underline">
          Go home
        </Link>
      </div>
    </div>
  );
}
