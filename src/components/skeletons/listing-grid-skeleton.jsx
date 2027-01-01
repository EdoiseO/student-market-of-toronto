import { ListingGrid } from "@/components/listing-grid";
import { ListingCardSkeleton } from "./listing-card-skeleton";

export function ListingGridSkeleton({ count = 8, compact = false, homePreview = false, detailed = true }) {
  const cards = Array.from({ length: count }, (_, index) => (
    <ListingCardSkeleton key={index} compact={compact} detailed={detailed} />
  ));

  if (compact) {
    return <ListingGrid homePreview={homePreview}>{cards}</ListingGrid>;
  }

  return (
    <div aria-hidden="true" className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {cards}
    </div>
  );
}
