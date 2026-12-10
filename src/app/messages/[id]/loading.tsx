export default function ConversationLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-3 w-32 animate-pulse rounded bg-muted" />
      <div className="mt-4 h-9 w-64 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-4 w-52 animate-pulse rounded bg-muted" />
      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
        <div className="space-y-5 px-4 py-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className={index % 2 === 0 ? "flex justify-start" : "flex justify-end"}
            >
              <div className="h-16 w-2/3 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
        <div className="h-28 animate-pulse border-t border-border bg-muted/50" />
      </div>
      <p className="sr-only">Loading the conversation…</p>
    </div>
  );
}
