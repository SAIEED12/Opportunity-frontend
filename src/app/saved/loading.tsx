import { CardGridSkeleton, Skeleton } from "@/components/ui/skeletons";

export default function SavedLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-10 w-72" />
      <Skeleton className="mt-3 h-4 w-52" />
      <div className="mt-6 flex gap-2">
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      <div className="mt-6">
        <CardGridSkeleton />
      </div>
      <p className="sr-only">Loading saved opportunities...</p>
    </div>
  );
}
