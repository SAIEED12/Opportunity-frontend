import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="eyebrow text-muted-foreground">404 · Not found</p>
      <h1 className="mt-2 text-5xl text-ink">This page is not on the board.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        The listing may have been closed, removed, or the link is wrong. Open listings are
        always visible from the boards below.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/jobs" className="rounded-md bg-ink px-4 py-2 font-medium text-primary-foreground hover:bg-ink/90">
          Browse jobs
        </Link>
        <Link href="/projects" className="rounded-md border border-border bg-card px-4 py-2 font-medium hover:bg-muted">
          Browse projects
        </Link>
        <Link href="/" className="rounded-md px-4 py-2 font-medium underline-offset-4 hover:underline">
          Go home
        </Link>
      </div>
    </div>
  );
}
