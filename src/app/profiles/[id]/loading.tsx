import { Skeleton } from "@/components/ui/skeletons";

export default function PublicProfileLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"
      aria-busy="true"
    >
      <Skeleton className="h-3 w-40" />
      <div className="mt-4 rounded-xl border border-border bg-card p-6 shadow-panel sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Skeleton className="size-16 rounded-full sm:size-20" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-10 w-64 max-w-full" />
            <Skeleton className="h-4 w-52 max-w-full" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <Skeleton className="h-6 w-24" />
            <div className="mt-3 space-y-2.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <Skeleton className="h-6 w-32" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-20 w-full rounded-md" />
              <Skeleton className="h-20 w-full rounded-md" />
            </div>
          </div>
        </div>
        <div>
          <div className="rounded-lg border border-border bg-card p-5">
            <Skeleton className="h-6 w-28" />
            <div className="mt-4 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="mt-5 h-11 w-full rounded-md" />
          </div>
        </div>
      </div>
      <p className="sr-only">Loading profile…</p>
    </div>
  );
}
