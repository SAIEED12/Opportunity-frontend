export default function ApplicationDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-3 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-4 h-10 w-72 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-4 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
          <div className="h-48 animate-pulse rounded-lg border border-border bg-card" />
        </div>
        <div className="h-40 animate-pulse rounded-lg border border-border bg-card" />
      </div>
      <p className="sr-only">Loading application…</p>
    </div>
  );
}
