import { cn } from "@/lib/utils";

export function ListingGrid({ children, homePreview = false }) {
  return (
    <div className="@container min-w-0">
      <div
        className={cn(
          // Measure after sidebar and section padding. Skip five columns for six-item groups.
          "grid grid-cols-2 gap-3 md:gap-4 @min-[720px]:grid-cols-4 @min-[1060px]:grid-cols-6",
          homePreview
            ? "@max-[1060px]:[&>:nth-child(n+5)]:hidden"
            : "md:@min-[540px]:grid-cols-3",
        )}
      >
        {children}
      </div>
    </div>
  );
}
