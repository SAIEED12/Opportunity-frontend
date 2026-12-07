export default function ProjectsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-60 animate-pulse rounded bg-muted" />
      <div className="mt-6 h-20 animate-pulse rounded-lg bg-muted" />
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-44 animate-pulse rounded-lg border border-border bg-card" />
        ))}
      </div>
      <p className="sr-only">Loading projects…</p>
    </div>
  );
}
