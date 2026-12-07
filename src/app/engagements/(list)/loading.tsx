export default function EngagementsLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-6 w-20 animate-pulse rounded-full bg-muted" />
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-lg border border-border bg-card" />
        ))}
      </div>
      <p className="sr-only">Loading engagements…</p>
    </div>
  );
}
