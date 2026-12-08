import { CardGridSkeleton, Skeleton } from "@/components/ui/skeletons";

export default function HomeLoading() {
  return (
    <div aria-busy="true">
      <section className="border-b border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:py-28">
          <div>
            <Skeleton className="h-3 w-56" />
            <Skeleton className="mt-6 h-14 w-full max-w-xl" />
            <Skeleton className="mt-3 h-14 w-3/4" />
            <Skeleton className="mt-6 h-4 w-full max-w-lg" />
            <Skeleton className="mt-2 h-4 w-5/6 max-w-md" />
            <Skeleton className="mt-8 h-16 w-full max-w-2xl rounded-lg" />
            <div className="mt-4 flex gap-3">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-11 w-40 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-2 h-8 w-56" />
        <div className="mt-6">
          <CardGridSkeleton count={3} />
        </div>
      </section>
      <p className="sr-only">Loading Opportunity…</p>
    </div>
  );
}
