export default function NotificationsLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-3 w-16 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
      <div className="mt-6 flex gap-2">
        <div className="h-6 w-14 animate-pulse rounded-full bg-muted" />
        <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-start gap-3 px-5 py-4">
            <div className="size-10 shrink-0 animate-pulse rounded-[6px] bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-48 animate-pulse rounded bg-muted" />
              <div className="h-3 w-full max-w-md animate-pulse rounded bg-muted" />
            </div>
            <div className="h-3 w-10 shrink-0 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <p className="sr-only">Loading notifications…</p>
    </div>
  );
}
