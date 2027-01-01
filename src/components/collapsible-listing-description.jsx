"use client";

import * as React from "react";

import { ListingDescriptionContent } from "@/components/listing-description-content";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export function CollapsibleListingDescription({ description, className }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [canExpand, setCanExpand] = React.useState(false);
  const textRef = React.useRef(null);
  const descriptionId = React.useId();
  const { language } = useLanguage();

  React.useEffect(() => {
    const text = textRef.current;
    if (!text || isExpanded) return;

    const observer = new ResizeObserver(() => {
      setCanExpand(text.scrollHeight > text.clientHeight + 1);
    });
    observer.observe(text);
    return () => observer.disconnect();
  }, [description, isExpanded]);

  return (
    <div>
      <ListingDescriptionContent
        id={descriptionId}
        ref={textRef}
        description={description}
        className={cn(
          "leading-[21px] wrap-anywhere text-pretty text-zinc-700 dark:text-zinc-300",
          !isExpanded && "line-clamp-5",
          className,
        )}
      />
      {canExpand ? (
        <button
          type="button"
          aria-controls={descriptionId}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((currentValue) => !currentValue)}
          className="mt-1 inline-flex min-h-11 items-center rounded-lg px-1 text-xs font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isExpanded
            ? language === "fr"
              ? "Afficher moins"
              : "Show less"
            : language === "fr"
              ? "Lire la suite"
              : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
