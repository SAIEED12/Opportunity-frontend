"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

/**
 * A company's logo when the API supplies a working one, otherwise its
 * initials. Broken image URLs fall back instead of leaving a gap.
 */
export function CompanyMark({
  name,
  logo,
  className,
}: {
  name: string | null | undefined;
  logo?: string | null;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const label = name?.trim() || "Organization";
  const showImage = Boolean(logo) && !broken;

  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-[6px] border border-primary/10 bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
    >
      {showImage ? (
        // Arbitrary remote hosts are not known ahead of time, so a plain img is used.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo ?? ""}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="font-display tracking-wide">{initials(label)}</span>
      )}
    </span>
  );
}
