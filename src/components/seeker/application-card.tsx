import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Briefcase, CalendarDays, MapPin } from "lucide-react";

import { formatDate, humanize } from "@/lib/format";
import type { Application } from "@/lib/types";
import { StatusStamp } from "@/components/ui/status-stamp";

export function ApplicationCard({ application }: { application: Application }) {
  const job = application.job;

  return (
    <article
      className="stub flex flex-col p-4 transition-shadow hover:shadow-sm"
      style={{ "--spine": "var(--ink)" } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-muted-foreground">Application</p>
        <StatusStamp status={application.status} />
      </div>
      <h3 className="mt-1.5 text-xl leading-tight text-ink">
        <Link
          href={`/applications/${application.id}`}
          className="underline-offset-4 hover:underline"
        >
          {job?.title ?? "Job application"}
        </Link>
      </h3>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {job && (
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3.5" />
            {humanize(job.jobType)}
          </span>
        )}
        {job?.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {job.location}
          </span>
        )}
        <span className="inline-flex items-center gap-1 font-mono">
          <CalendarDays className="size-3.5" />
          Applied {formatDate(application.createdAt)}
        </span>
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-border pt-3 text-xs">
        <span className="font-mono text-muted-foreground">#{application.id.slice(0, 8)}</span>
        <Link
          href={`/applications/${application.id}`}
          className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
        >
          Open receipt <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
