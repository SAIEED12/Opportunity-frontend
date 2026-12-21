import Link from "next/link";
import { CalendarClock, UserRound } from "lucide-react";

import { formatDate, formatMoney, humanize } from "@/lib/format";
import { withdrawProposalAction } from "@/lib/actions/seeker";
import type { Proposal } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageButton } from "@/components/messages/message-button";
import { WithdrawButton } from "@/components/seeker/withdraw-button";

export function ProposalCard({
  proposal,
  engagementId,
}: {
  proposal: Proposal;
  engagementId?: string | null;
}) {
  const project = proposal.project;
  const canWithdraw = proposal.status === "SUBMITTED";

  return (
    <article className="flex flex-col rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-muted-foreground">Proposal</p>
        <StatusBadge status={proposal.status} />
      </div>
      <h3 className="mt-1.5 text-xl leading-tight text-ink">{project.title}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <UserRound className="size-3.5" />
          {project.client.fullName}
        </span>
        <span className="inline-flex items-center gap-1 font-mono">
          <CalendarClock className="size-3.5" />
          Sent {formatDate(proposal.createdAt)}
        </span>
        <span className="font-mono">{humanize(project.projectType)}</span>
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-3 border-y border-dashed border-border py-3 text-sm">
        <div>
          <dt className="eyebrow text-muted-foreground">Your bid</dt>
          <dd className="mt-0.5 font-display text-lg text-ink">
            {formatMoney(proposal.proposedAmount, project.currency)}
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-muted-foreground">Hourly rate</dt>
          <dd className="mt-0.5 font-display text-lg text-ink">
            {proposal.proposedRate
              ? `${formatMoney(proposal.proposedRate, project.currency)}/hr`
              : "—"}
          </dd>
        </div>
      </dl>

      <details className="group mt-3 text-sm">
        <summary className="cursor-pointer list-none text-xs font-medium text-ink marker:content-none">
          <span className="underline-offset-4 group-open:no-underline hover:underline">
            Read cover letter
          </span>
        </summary>
        <p className="mt-2 leading-relaxed whitespace-pre-line text-foreground/80">
          {proposal.coverLetter}
        </p>
      </details>

      <div className="mt-3 flex flex-wrap items-start gap-2">
        {proposal.status === "ACCEPTED" && engagementId && (
          <Link
            href={`/engagements/${engagementId}`}
            className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open engagement
          </Link>
        )}
        {proposal.status !== "WITHDRAWN" && (
          <MessageButton
            contextType="PROPOSAL"
            contextId={proposal.id}
            label="Message client"
          />
        )}
        {canWithdraw && (
          <WithdrawButton
            action={withdrawProposalAction.bind(null, proposal.id)}
            label="Withdraw proposal"
            confirmText="Withdraw this proposal? The client will no longer see it as pending."
          />
        )}
      </div>
    </article>
  );
}
