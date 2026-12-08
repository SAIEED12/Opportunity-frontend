import { CardGridSkeleton, Skeleton } from "@/components/ui/skeletons";

export default function JobsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-10 w-64" />
      <Skeleton className="mt-3 h-4 w-48" />
      <Skeleton className="mt-6 h-20 rounded-lg" />
      <div className="mt-6">
        <CardGridSkeleton />
      </div>
      <p className="sr-only">Loading jobs…</p>
    </div>
  );
}
