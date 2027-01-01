"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { REMOTE_IMAGE_BLUR_DATA_URL } from "@/lib/image-config";
import { cn } from "@/lib/utils";

export function ListingPhotoCarousel({ photos, title }) {
  const [isViewerOpen, setIsViewerOpen] = React.useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);
  const [carouselApi, setCarouselApi] = React.useState();
  const activeButtonRef = React.useRef(null);
  const thumbnailsRef = React.useRef(null);
  const activePhoto = photos[activePhotoIndex];
  const hasMultiplePhotos = photos.length > 1;
  const carouselOptions = React.useMemo(
    () => ({
      loop: hasMultiplePhotos,
      watchDrag: hasMultiplePhotos,
      duration: 20,
      breakpoints: {
        "(prefers-reduced-motion: reduce)": { duration: 0 },
      },
    }),
    [hasMultiplePhotos],
  );

  function showPreviousPhoto() {
    carouselApi?.scrollPrev(true);
  }

  function showNextPhoto() {
    carouselApi?.scrollNext(true);
  }

  React.useEffect(() => {
    if (!carouselApi) {
      return undefined;
    }

    const updateActivePhoto = () => {
      const index = carouselApi.selectedScrollSnap();
      setActivePhotoIndex(index);

      // Scroll only the thumbnail strip, without moving the listing page.
      const strip = thumbnailsRef.current;
      const thumbnail = strip?.children[index];
      if (thumbnail) {
        strip.scrollLeft = thumbnail.offsetLeft - (strip.clientWidth - thumbnail.offsetWidth) / 2;
      }
    };

    updateActivePhoto();
    carouselApi.on("select", updateActivePhoto);
    carouselApi.on("reInit", updateActivePhoto);

    return () => {
      carouselApi.off("select", updateActivePhoto);
      carouselApi.off("reInit", updateActivePhoto);
    };
  }, [carouselApi]);

  function handleViewerKeyDown(event) {
    if (!hasMultiplePhotos) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPreviousPhoto();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showNextPhoto();
    }
  }

  return (
    <DialogPrimitive.Root open={isViewerOpen} onOpenChange={setIsViewerOpen}>
      <div className="min-w-0 space-y-2" role="region" aria-label={`${title} photos`}>
        <Carousel
          className="w-full"
          setApi={setCarouselApi}
          opts={carouselOptions}
        >
          <CarouselContent className="[touch-action:pan-y_pinch-zoom]">
            {photos.map((photo, index) => (
              <CarouselItem key={`${photo.label}-${index}`} inert={activePhotoIndex !== index}>
                <div className="relative h-[216px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-border dark:bg-zinc-950 min-[430px]:h-[232px] md:h-[280px] xl:aspect-[16/9] xl:h-auto xl:rounded-[2rem]">
                  {photo.imageUrl ? (
                    <button
                      ref={activePhotoIndex === index ? activeButtonRef : null}
                      type="button"
                      aria-label={`View ${title} photo ${index + 1} full size`}
                      className="relative block h-full w-full cursor-zoom-in outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary/70"
                      onClick={() => setIsViewerOpen(true)}
                    >
                      <Image
                        src={photo.imageUrl}
                        alt={`${title} photo ${index + 1}`}
                        fill
                        sizes="(min-width: 1280px) min(58vw, 820px), (min-width: 768px) calc(100vw - 8rem), calc(100vw - 3.5rem)"
                        preload={index === 0}
                        placeholder="blur"
                        blurDataURL={REMOTE_IMAGE_BLUR_DATA_URL}
                        className="object-contain"
                      />
                      <span className="absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full bg-black/65 text-white shadow-sm backdrop-blur-sm md:right-5 md:top-5">
                        <Maximize2 className="size-5" aria-hidden="true" />
                      </span>
                    </button>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-8xl font-semibold text-zinc-500 dark:text-muted-foreground">
                      {index + 1}
                    </span>
                  )}
                  <div className="pointer-events-none absolute left-3 top-3 z-10 md:left-5 md:top-5">
                    <Badge variant="secondary" className="bg-white/90 text-zinc-950 dark:bg-background/90 dark:text-foreground">
                      {photo.label}
                      {hasMultiplePhotos ? ` / ${photos.length}` : ""}
                    </Badge>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {hasMultiplePhotos ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute inset-y-0 left-2 z-20 my-auto size-[44px] rounded-full bg-white/90 text-zinc-900 shadow-sm hover:bg-white md:left-4 dark:border-white/20 dark:bg-background/90 dark:text-foreground dark:hover:bg-background"
                aria-label="Show previous photo"
                onClick={showPreviousPhoto}
              >
                <ChevronLeft className="size-5" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute inset-y-0 right-2 z-20 my-auto size-[44px] rounded-full bg-white/90 text-zinc-900 shadow-sm hover:bg-white md:right-4 dark:border-white/20 dark:bg-background/90 dark:text-foreground dark:hover:bg-background"
                aria-label="Show next photo"
                onClick={showNextPhoto}
              >
                <ChevronRight className="size-5" />
              </Button>
            </>
          ) : null}
        </Carousel>

        {hasMultiplePhotos ? (
          <div
            ref={thumbnailsRef}
            role="group"
            aria-label={`${title} photo previews`}
            className="relative mx-auto flex w-fit max-w-full gap-2 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] md:gap-2.5 [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((photo, index) => (
              <button
                key={`${photo.label}-thumbnail-${index}`}
                type="button"
                aria-label={`Show ${title} photo ${index + 1}`}
                aria-current={activePhotoIndex === index ? "true" : undefined}
                onClick={() => carouselApi?.scrollTo(index, true)}
                className={cn(
                  "relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border bg-zinc-100 outline-none transition focus-visible:ring-2 focus-visible:ring-foreground md:h-16 md:w-20 dark:bg-muted",
                  activePhotoIndex === index
                    ? "border-foreground ring-2 ring-foreground ring-offset-1 ring-offset-card"
                    : "border-zinc-200 hover:border-zinc-400 dark:border-border dark:hover:border-ring",
                )}
              >
                {photo.imageUrl ? (
                  <Image
                    src={photo.imageUrl}
                    alt=""
                    fill
                    sizes="80px"
                    placeholder="blur"
                    blurDataURL={REMOTE_IMAGE_BLUR_DATA_URL}
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xl font-semibold text-zinc-500 dark:text-muted-foreground">
                    {index + 1}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/95 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          // Fullscreen viewers close through their explicit controls or Escape,
          // not off-viewport pointer events from indirect input.
          onPointerDownOutside={(event) => event.preventDefault()}
          aria-describedby={undefined}
          className="fixed inset-0 z-[101] flex h-[100dvh] w-screen flex-col overflow-hidden bg-black text-white outline-none"
          onKeyDown={handleViewerKeyDown}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            activeButtonRef.current?.focus({ preventScroll: true });
          }}
        >
          <DialogPrimitive.Title className="sr-only">
            {title} full image
          </DialogPrimitive.Title>

          <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5">
            <p className="truncate text-sm font-medium text-white/90">
              {title}
              {hasMultiplePhotos ? ` · ${activePhotoIndex + 1} / ${photos.length}` : ""}
            </p>
            <DialogPrimitive.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 rounded-full text-white hover:bg-white/15 hover:text-white"
                aria-label="Close full image"
              >
                <X className="size-6" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            {activePhoto?.imageUrl ? (
              <Image
                key={activePhoto.imageUrl}
                src={activePhoto.imageUrl}
                alt={`${title} photo ${activePhotoIndex + 1}, full image`}
                fill
                sizes="100vw"
                loading="eager"
                placeholder="blur"
                blurDataURL={REMOTE_IMAGE_BLUR_DATA_URL}
                className="object-contain p-2 sm:p-5"
              />
            ) : null}

            {hasMultiplePhotos ? (
              <>
                <button
                  type="button"
                  className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white shadow-sm backdrop-blur-sm transition-colors duration-100 hover:bg-black/70 active:bg-black/80 motion-reduce:transition-none sm:left-4"
                  aria-label="Show previous photo"
                  onClick={showPreviousPhoto}
                >
                  <ChevronLeft className="size-7" />
                </button>
                <button
                  type="button"
                  className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white shadow-sm backdrop-blur-sm transition-colors duration-100 hover:bg-black/70 active:bg-black/80 motion-reduce:transition-none sm:right-4"
                  aria-label="Show next photo"
                  onClick={showNextPhoto}
                >
                  <ChevronRight className="size-7" />
                </button>
              </>
            ) : null}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
