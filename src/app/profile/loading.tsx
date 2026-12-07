export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
          <div className="h-44 animate-pulse rounded-lg border border-border bg-card" />
        </div>
      </div>
      <p className="sr-only">Loading your profile…</p>
    </div>
  );
}
