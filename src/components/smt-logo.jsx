import Image from "next/image";

import { cn } from "@/lib/utils";

import wordmark from "./smt-wordmark.svg";

// The adjacent marketplace name labels the home link.
export function SMTMark({ className }) {
  return (
    <svg aria-hidden="true" viewBox="70 10 946 495" width="46" height="24" className={cn("shrink-0 fill-current", className)}>
      <use href={`${wordmark.src}#initials`} />
    </svg>
  );
}

export function SMTLogo({ className, priority = false }) {
  // Keep the 16:9 layout of the previous 128×72 and 256×144 image variants.
  return (
    <Image
      src={wordmark}
      alt="Student Market of Toronto"
      width={1094}
      height={615}
      unoptimized
      priority={priority}
      className={cn("aspect-video h-auto w-full dark:invert", className)}
    />
  );
}
