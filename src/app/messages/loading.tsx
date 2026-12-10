export default function MessagesLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-3 w-16 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
      <div className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <div className="size-11 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
              <div className="h-3 w-56 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only">Loading conversations…</p>
    </div>
  );
}
