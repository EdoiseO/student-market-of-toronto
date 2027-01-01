import { ListingRailSkeleton } from "@/components/skeletons/listing-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

function ListingPhotoGallerySkeleton() {
  return (
    <div className="min-w-0 space-y-2">
      <Skeleton className="h-[216px] w-full rounded-2xl min-[430px]:h-[232px] md:h-[280px] xl:aspect-[16/9] xl:h-auto xl:rounded-[2rem]" />
      <div className="mx-auto flex w-fit max-w-full gap-2 overflow-hidden p-1 md:gap-2.5">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-14 shrink-0 rounded-xl md:h-16 md:w-20" />
        ))}
      </div>
    </div>
  );
}

function ListingDetailsSkeleton() {
  return (
    <div className="order-2 rounded-2xl bg-muted/40 px-3.5 pt-2.5 pb-3.5 ring-1 ring-border md:rounded-[2rem] md:p-7 xl:order-none">
      <div className="md:space-y-6">
        <div className="-mr-1 flex items-center justify-between gap-2 md:mr-0 md:items-start md:gap-4">
          <div className="min-w-0 flex-1 md:space-y-3">
            <Skeleton className="hidden h-5 w-20 rounded-full md:block" />
            <div className="flex items-center justify-between gap-3 md:block md:space-y-2">
              <Skeleton className="h-5 w-1/2 md:h-10 md:w-4/5" />
              <Skeleton className="h-5 w-1/3 md:h-9 md:w-28" />
            </div>
          </div>
          <Skeleton className="size-11 shrink-0 rounded-full" />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-3 md:hidden">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-[25px] w-14 rounded-full" />
        </div>
        <div className="hidden grid-cols-2 gap-3 md:grid">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="space-y-2 rounded-xl bg-card p-3 ring-1 ring-border md:rounded-2xl md:p-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>

        <div className="flex min-w-0 items-center gap-3 max-md:mt-[15px]">
          <Skeleton className="size-11 shrink-0 rounded-full md:hidden" />
          <Skeleton className="h-11 min-w-0 flex-1 rounded-lg md:h-12 md:w-40 md:flex-none" />
        </div>
      </div>
    </div>
  );
}

function SellerSkeleton() {
  return (
    <div className="order-3 rounded-2xl bg-card px-3.5 pt-3 pb-3.5 ring-1 ring-border md:rounded-[2rem] md:p-7 xl:order-none">
      <div className="flex flex-col gap-[13px] md:gap-5">
        <div className="flex min-h-11 items-center gap-3 md:gap-4">
          <Skeleton className="size-11 shrink-0 rounded-full md:size-14" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-5 w-40 max-w-full md:h-6" />
            <Skeleton className="h-3 w-32 max-w-full" />
          </div>
          <Skeleton className="h-3 w-20 shrink-0 max-[360px]:w-4 md:hidden" />
        </div>

        <div className="border-t border-border pt-[13px] md:hidden">
          <div className="mb-2 flex h-5 items-center justify-between">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/5" />
          </div>
          <div className="space-y-2 py-1">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <div className="hidden grid-cols-2 gap-3 md:grid">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex items-center gap-2 rounded-xl bg-muted/40 p-3 ring-1 ring-border md:gap-3 md:rounded-2xl md:p-4">
              <Skeleton className="size-4 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-3 w-20 max-w-full" />
              </div>
            </div>
          ))}
        </div>

        <Skeleton className="hidden h-12 w-full rounded-lg md:block" />
      </div>
    </div>
  );
}

function DescriptionSkeleton() {
  return (
    <div className="order-4 hidden overflow-hidden rounded-[2rem] bg-card ring-1 ring-border md:block xl:order-none">
      <div className="border-b border-border px-4 py-3 md:px-7 md:py-5">
        <Skeleton className="h-6 w-32 md:h-7" />
      </div>
      <div className="space-y-2 px-4 py-4 md:px-7 md:py-6">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
}

function MeetupLocationSkeleton() {
  return (
    <section className="rounded-3xl bg-card p-4 shadow-sm ring-1 ring-border md:p-8">
      <div className="mb-3 flex items-center gap-2 md:mb-5 md:gap-3">
        <Skeleton className="size-4 shrink-0 rounded-full md:size-5" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-6 w-44 md:h-7" />
          <Skeleton className="h-3 w-64 max-w-full" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl ring-1 ring-border md:rounded-[2rem]">
        <Skeleton className="h-[168px] w-full rounded-none min-[430px]:h-[184px] md:h-[288px]" />
        <div className="flex items-center gap-2.5 bg-card p-3 md:gap-3 md:p-4">
          <Skeleton className="hidden size-10 shrink-0 rounded-full min-[360px]:block" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-36 max-w-full" />
          </div>
          <Skeleton className="h-11 w-28 shrink-0 rounded-xl" />
        </div>
      </div>
    </section>
  );
}

function SimilarListingsSkeleton() {
  return (
    <section className="rounded-3xl bg-muted/40 p-4 shadow-sm ring-1 ring-border md:p-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="hidden gap-2 md:flex">
          <Skeleton className="size-11 rounded-full" />
          <Skeleton className="size-11 rounded-full" />
        </div>
      </div>

      <ListingRailSkeleton />
    </section>
  );
}

export function ListingDetailSkeleton() {
  return (
    <div aria-hidden="true" className="flex min-w-0 flex-col gap-4 md:gap-8">
      <section className="rounded-3xl bg-card p-3 shadow-sm ring-1 ring-border md:p-8">
        <div className="grid grid-cols-1 gap-3 md:gap-8 xl:grid-cols-[minmax(0,1.45fr)_minmax(256px,0.95fr)]">
          <div className="contents xl:flex xl:flex-col xl:gap-5">
            <div className="order-1 min-w-0 xl:order-none">
              <ListingPhotoGallerySkeleton />
            </div>
            <DescriptionSkeleton />
          </div>

          <div className="contents xl:flex xl:flex-col xl:gap-5">
            <ListingDetailsSkeleton />
            <SellerSkeleton />
          </div>
        </div>
      </section>

      <MeetupLocationSkeleton />
      <SimilarListingsSkeleton />
    </div>
  );
}
