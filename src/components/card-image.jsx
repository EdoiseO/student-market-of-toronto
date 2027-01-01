"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { getTranslatedListingBadge } from "@/lib/listing-badges";
import { REMOTE_IMAGE_BLUR_DATA_URL } from "@/lib/image-config";
import { cn } from "@/lib/utils";

const HOVER_IMAGE_CYCLE_MS = 900;
const GRID_IMAGE_SIZES = "(max-width: 767px) calc((100vw - 4.75rem) / 2), (max-width: 1199px) 33vw, (max-width: 1419px) 20vw, 230px";
const RAIL_IMAGE_SIZES = "(max-width: 429px) calc((100vw - 3.75rem) / 2), (max-width: 767px) 192px, 208px";
const DEFAULT_IMAGE_SIZES = "(max-width: 767px) calc(100vw - 4rem), (max-width: 1023px) 50vw, (max-width: 1535px) 33vw, 25vw";

export function CardImage({
  badge,
  title = "Campus essentials bundle",
  price = "$40.00",
  meta = "St. George Campus",
  imageUrl,
  imageUrls,
  imageAlt = "Marketplace card",
  imageSizes,
  actionLabel,
  href = "#",
  compact = false,
  rail = false,
  prioritizeImage = false,
}) {
  const { t } = useLanguage();
  const images = React.useMemo(() => {
    const normalizedImages = (imageUrls ?? []).filter(Boolean);

    if (normalizedImages.length > 0) {
      return normalizedImages;
    }

    return imageUrl ? [imageUrl] : [];
  }, [imageUrl, imageUrls]);

  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [isCycling, setIsCycling] = React.useState(false);
  const hasMultipleImages = images.length > 1;
  const eager = prioritizeImage && activeImageIndex === 0;
  const sizes = imageSizes ?? (rail ? RAIL_IMAGE_SIZES : compact ? GRID_IMAGE_SIZES : DEFAULT_IMAGE_SIZES);

  React.useEffect(() => {
    setActiveImageIndex((currentIndex) =>
      currentIndex >= images.length ? 0 : currentIndex
    );
  }, [images.length]);

  function startPreview() {
    if (!hasMultipleImages || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    setIsCycling(true);
    setActiveImageIndex(0);
  }

  function handleFocus(event) {
    const link = event.currentTarget;
    if (!link.matches(":focus-visible")) return;

    // Tab can land on a partially visible item without scrolling the rail.
    if (rail) link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    startPreview();
  }

  function stopPreview() {
    setIsCycling(false);
    setActiveImageIndex(0);
  }

  React.useEffect(() => {
    if (!hasMultipleImages || !isCycling) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveImageIndex((currentIndex) => (currentIndex + 1) % images.length);
    }, HOVER_IMAGE_CYCLE_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [hasMultipleImages, images.length, isCycling]);

  return (
    <Link
      href={href}
      className={cn(
        "group @container block h-full min-w-0 rounded-xl [-webkit-tap-highlight-color:transparent]",
        "transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:opacity-90",
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") startPreview();
      }}
      onPointerLeave={stopPreview}
      onFocus={handleFocus}
      onBlur={stopPreview}
      aria-label={`${actionLabel ?? t.viewListing}: ${title}`}
    >
      <Card className={cn(
        // Paint the border and shadow on the same box so they round together at browser zoom.
        "h-full w-full gap-0 border border-zinc-200/80 bg-white py-0 shadow-sm ring-0 dark:border-zinc-600 dark:bg-card [content-visibility:auto]",
        // Reserve the 4:3 photo and the four lines of text while offscreen.
        compact ? "[contain-intrinsic-height:auto_calc((100cqw_-_2px)*0.75_+_7.25rem)]" : "[contain-intrinsic-height:auto_360px]",
      )}>
        <div
          className={cn(
            "relative w-full shrink-0 overflow-hidden bg-zinc-200 dark:bg-muted",
            compact
              ? "aspect-[4/3]"
              : "h-[156px] min-[430px]:h-[168px] md:h-[200px] lg:h-[220px]",
          )}
        >
          {images.length > 0 ? (
            <Image
              key={`${images[activeImageIndex]}-${activeImageIndex}`}
              src={images[activeImageIndex]}
              alt={imageAlt}
              fill
              sizes={eager ? sizes : `auto, ${sizes}`}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              placeholder="blur"
              blurDataURL={REMOTE_IMAGE_BLUR_DATA_URL}
              className="object-cover motion-safe:animate-in fade-in duration-500 ease-out"
            />
          ) : (
            <div
              aria-label={imageAlt}
              className="h-full w-full bg-zinc-200 dark:bg-muted"
            />
          )}
          {badge ? (
            <div className={cn("absolute z-10", compact ? "inset-x-2 top-2" : "inset-x-3 top-3")}>
              <Badge
                variant="secondary"
                className={cn(
                  "max-w-full wrap-anywhere bg-white/90 text-zinc-900 dark:bg-background/90 dark:text-foreground",
                  compact && "px-2 py-0 text-xs",
                )}
              >
                {getTranslatedListingBadge(badge, t)}
              </Badge>
            </div>
          ) : null}
        </div>
        <CardContent className={cn("flex flex-1 flex-col", compact ? "gap-1.5 p-3" : "gap-2 p-4")}>
          <CardTitle
            className={cn(
              "line-clamp-2 wrap-anywhere font-semibold text-zinc-950 dark:text-foreground",
              compact ? "min-h-10 text-sm leading-5" : "min-h-14 text-lg leading-7",
            )}
          >
            {title}
          </CardTitle>
          <p
            className={cn(
              "font-bold text-foreground",
              compact ? "text-base leading-6" : "text-lg",
              compact && price?.length > 9 && "text-[clamp(0.75rem,10cqw,1rem)]",
            )}
          >
            {price}
          </p>
          <p className={cn("truncate text-zinc-500 dark:text-muted-foreground", compact ? "min-h-4 text-xs" : "min-h-5 text-sm")}>
            {meta}
          </p>
        </CardContent>
        <CardFooter
          className={cn(
            "border-t border-zinc-100 bg-zinc-50/70 dark:border-border dark:bg-muted/40",
            compact ? "hidden" : "hidden md:flex",
          )}
        >
          <div className="w-full rounded-lg bg-zinc-950 px-2.5 py-1.5 text-center text-sm font-medium text-white transition-colors group-hover:bg-zinc-800 group-focus-visible:bg-zinc-800 dark:bg-primary dark:text-primary-foreground dark:group-hover:bg-primary/90 dark:group-focus-visible:bg-primary/90">
            {actionLabel ?? t.viewListing}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
