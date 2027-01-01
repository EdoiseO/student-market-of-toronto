import { Children } from "react";

import { cn } from "@/lib/utils";

export function ListingRail({ children, loading = false, ...props }) {
  return (
    <div
      role="list"
      aria-hidden={loading || undefined}
      className={cn(
        // Reserve space for the raised card and its outline, even after snapping.
        "-mx-2 -mt-2 flex items-start gap-3 px-2 pt-2 pb-3",
        loading
          ? "overflow-hidden"
          : "snap-x snap-mandatory scroll-px-2 overflow-x-auto overscroll-x-contain scroll-smooth has-focus-visible:snap-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
      {...props}
    >
      {Children.map(children, (child) => (
        <div
          role="listitem"
          className="w-[calc((100%_-_0.75rem)/2)] max-w-48 min-w-0 flex-none snap-start sm:w-44 md:w-48 lg:w-52 lg:max-w-52"
        >
          {child}
        </div>
      ))}
    </div>
  );
}
