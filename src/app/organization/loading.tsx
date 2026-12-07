export default function OrganizationLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="h-96 animate-pulse rounded-lg border border-border bg-card" />
        <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
      </div>
      <p className="sr-only">Loading organization…</p>
    </div>
  );
}
