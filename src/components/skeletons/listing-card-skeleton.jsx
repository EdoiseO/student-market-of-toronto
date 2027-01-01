import { ListingRail } from "@/components/listing-rail";
import { Skeleton } from "@/components/ui/skeleton";

export function ListingCardSkeleton({ compact = false, detailed = true }) {
  if (compact && !detailed) {
    // Later sections reserve the same photo and text space with one placeholder.
    return <Skeleton aria-hidden="true" className="box-content aspect-[4/3] w-[calc(100%-2px)] rounded-xl border border-transparent pb-[7.25rem]" />;
  }

  return (
    <div
      aria-hidden="true"
      className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card dark:border-zinc-600"
    >
      <Skeleton
        className={
          compact
            ? "aspect-[4/3] w-full rounded-none"
            : "h-[156px] w-full rounded-none min-[430px]:h-[168px] md:h-[200px] lg:h-[220px]"
        }
      />

      <div className={compact ? "flex flex-col gap-1.5 p-3" : "flex flex-col gap-2 p-4"}>
        <div className={compact ? "grid h-10 items-center" : "grid h-14 items-center"}>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <Skeleton className={compact ? "h-6 w-1/3" : "h-7 w-1/3"} />
        <Skeleton className={compact ? "h-4 w-2/3" : "h-5 w-2/3"} />
      </div>
      {!compact && (
        <div className="hidden border-t p-4 md:block">
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      )}
    </div>
  );
}

export function ListingRailSkeleton() {
  return (
    <ListingRail loading>
      {Array.from({ length: 8 }, (_, index) => (
        <ListingCardSkeleton key={index} compact />
      ))}
    </ListingRail>
  );
}
