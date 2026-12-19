import { CardSkeleton, Skeleton } from "@/components/ui/skeletons";

export default function OrganizationDetailLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"
      aria-busy="true"
    >
      <Skeleton className="h-3 w-40" />
      <div className="mt-4 rounded-xl border border-border bg-card p-6 shadow-panel sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Skeleton className="size-16 rounded-lg" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-10 w-64 max-w-full" />
            <Skeleton className="h-3 w-48" />
          </div>
          <Skeleton className="h-11 w-36 rounded-md" />
        </div>
        <div className="mt-7 flex gap-3 border-t border-border pt-4">
          <Skeleton className="h-11 w-40 rounded-md" />
          <Skeleton className="h-11 w-36 rounded-md" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-7 w-40" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <Skeleton className="h-6 w-32" />
            <div className="mt-4 space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only">Loading organization…</p>
    </div>
  );
}
