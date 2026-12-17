import Link from "next/link";

import { cn } from "@/lib/utils";

export interface FilterOption {
  value?: string;
  label: string;
}

/** Stamp-style status filter that keeps state in the URL. */
export function FilterTabs({
  basePath,
  paramName,
  current,
  options,
  ariaLabel = "Filter by status",
}: {
  basePath: string;
  paramName: string;
  current?: string;
  options: FilterOption[];
  ariaLabel?: string;
}) {
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = (current ?? "") === (option.value ?? "");
        const href = option.value
          ? `${basePath}?${paramName}=${encodeURIComponent(option.value)}`
          : basePath;
        return (
          <Link
            key={option.label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase transition-colors",
              active
                ? "border-ink bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
