import Link from "next/link";
import { cn } from "@/lib/utils";

function hrefFor(
  basePath: string,
  params: Record<string, string | string[] | undefined>,
  page: number,
) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page" || value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => query.append(key, v));
    else if (value !== "") query.set(key, value);
  }
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({
  page,
  totalPages,
  total,
  basePath,
  params = {},
  className,
}: {
  page: number;
  totalPages: number;
  total?: number;
  basePath: string;
  params?: Record<string, string | string[] | undefined>;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex flex-wrap items-center justify-between gap-3", className)}
    >
      <p className="eyebrow text-muted-foreground">
        Page {page} of {totalPages}
        {typeof total === "number" ? ` Â· ${total} results` : ""}
      </p>
      <div className="flex items-center gap-1">
        <PageLink
          href={hrefFor(basePath, params, page - 1)}
          disabled={page <= 1}
          label="Previous"
        />
        {pages.map((p, index) => (
          <span key={p} className="flex items-center gap-1">
            {index > 0 && p - pages[index - 1] > 1 && (
              <span className="px-1 text-xs text-muted-foreground">â€¦</span>
            )}
            <Link
              href={hrefFor(basePath, params, p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "flex h-8 min-w-8 items-center justify-center rounded-md border px-2 font-mono text-xs transition-colors",
                p === page
                  ? "border-ink bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-muted",
              )}
            >
              {p}
            </Link>
          </span>
        ))}
        <PageLink
          href={hrefFor(basePath, params, page + 1)}
          disabled={page >= totalPages}
          label="Next"
        />
      </div>
    </nav>
  );
}

function PageLink({ href, disabled, label }: { href: string; disabled: boolean; label: string }) {
  if (disabled) {
    return (
      <span className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground/50">
        {label}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs transition-colors hover:bg-muted"
    >
      {label}
    </Link>
  );
}
