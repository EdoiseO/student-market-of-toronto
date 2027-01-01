import { Skeleton } from "@/components/ui/skeleton";

function MobileListingCardSkeleton() {
  return (
    <div className="rounded-[1.25rem] border border-border bg-card p-2.5 shadow-sm">
      <div className="flex min-w-0 items-center gap-2.5">
        <Skeleton className="size-14 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3.5 w-4/5" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
        </div>
        <Skeleton className="size-11 shrink-0 rounded-full" />
      </div>
    </div>
  );
}

function DesktopListingRowSkeleton() {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-border p-4 last:border-b-0">
      <Skeleton className="h-12 w-16 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="hidden h-4 w-20 @min-[54rem]/dashboard:block" />
      <Skeleton className="hidden h-4 w-28 @min-[54rem]/dashboard:block" />
      <Skeleton className="size-[44px] rounded-full" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-5 lg:px-7">
        <Skeleton className="h-9 w-44 lg:h-10" />
        <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
        <Skeleton className="mt-2 h-4 w-4/5 max-w-xl" />

        <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-3 md:hidden">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
        </div>
      </div>

      <div className="@container/dashboard space-y-5 p-4 pt-1.5 lg:px-8 lg:pb-8">
        <div className="space-y-3.5">
          <div className="flex flex-wrap gap-x-3 border-b border-border">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} className="my-3 h-5 w-16" />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="hidden h-11 w-40 @min-[34rem]/dashboard:block" />
            <Skeleton className="h-11 min-w-0 flex-1 rounded-xl" />
            <Skeleton className="size-11 rounded-xl @min-[34rem]/dashboard:hidden" />
            <Skeleton className="hidden h-11 w-full rounded-lg md:block @min-[26rem]/dashboard:w-24" />
          </div>
        </div>

        <div className="space-y-2.5 @min-[34rem]/dashboard:hidden">
          {Array.from({ length: 3 }, (_, index) => (
            <MobileListingCardSkeleton key={index} />
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-[1.125rem] border border-border @min-[34rem]/dashboard:block">
          <div className="flex items-center gap-4 border-b border-border bg-muted/40 px-5 py-3.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="hidden h-4 w-20 @min-[54rem]/dashboard:block" />
            <Skeleton className="hidden h-4 w-28 @min-[54rem]/dashboard:block" />
            <Skeleton className="h-4 w-14" />
          </div>
          {Array.from({ length: 5 }, (_, index) => (
            <DesktopListingRowSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
