"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Counts up once on mount; the final value is what renders without JS. */
function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (value === 0 || prefersReducedMotion()) return;
    const duration = 900;
    let start: number | null = null;

    const tick = (now: number) => {
      if (start === null) {
        start = now;
        setDisplay(0);
        frame.current = requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min((now - start) / duration, 1);
      // Ease out so the number settles instead of stopping abruptly.
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value]);

  return (
    <>
      <span aria-hidden>{display}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

function Stat({
  label,
  value,
  empty,
}: {
  label: string;
  value: number;
  empty: boolean;
}) {
  return (
    <div>
      <dd className="font-display text-3xl leading-none text-ink">
        {empty ? <span className="text-lg text-muted-foreground">None yet</span> : <CountUp value={value} />}
      </dd>
      <dt className="eyebrow mt-1.5 text-muted-foreground">{label}</dt>
    </div>
  );
}

export function BoardStats({
  jobs,
  projects,
  organizations,
  ok,
}: {
  jobs: number;
  projects: number;
  organizations: number;
  ok: boolean;
}) {
  const allEmpty = ok && jobs === 0 && projects === 0;
  const total = jobs + projects;

  return (
    <aside className="card-lift self-center rounded-lg border border-ink/15 bg-card p-6 shadow-panel">
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-border pb-4">
        <p className="eyebrow text-muted-foreground">Today on the board</p>
        <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-marigold/40 bg-marigold/10 px-2.5 text-[11px] font-medium tracking-wide text-ink uppercase">
          <span aria-hidden className={cn("size-1.5 rounded-full bg-marigold", ok && "live-dot")} />
          Live
        </span>
      </div>

      {!ok ? (
        <div className="mt-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            The board counts are unavailable right now. The listings below are still worth a
            look.
          </p>
          <Link
            href="/jobs"
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse jobs <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : allEmpty ? (
        <div className="mt-5">
          <p className="font-display text-xl text-ink">The board is quiet today.</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            No open jobs or briefs yet. Be the first to post a brief and set the pace.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/employer/projects"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Post a brief <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/projects"
              className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-medium text-ink transition-colors hover:bg-muted"
            >
              See the board
            </Link>
          </div>
        </div>
      ) : (
        <>
          <dl className="mt-5 grid grid-cols-3 gap-3">
            <Stat label="Open jobs" value={jobs} empty={jobs === 0} />
            <Stat label="Briefs" value={projects} empty={projects === 0} />
            <Stat label="Orgs" value={organizations} empty={organizations === 0} />
          </dl>
          <p className="mt-5 border-t border-dashed border-border pt-3 text-xs leading-relaxed text-muted-foreground">
            {total > 0
              ? "There are currently " + total + " open jobs and briefs on the board."
              : "No open jobs or briefs yet. Be the first to post a brief and set the pace."}
          </p>
        </>
      )}
    </aside>
  );
}
