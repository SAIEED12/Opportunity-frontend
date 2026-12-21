"use client";

import { useActionState } from "react";

import {
  acceptProposalAction,
  declineProposalAction,
} from "@/lib/actions/projects";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProposalDecision({
  projectId,
  proposalId,
  freelancerName,
}: {
  projectId: string;
  proposalId: string;
  freelancerName: string;
}) {
  const [acceptState, acceptAction] = useActionState(
    acceptProposalAction.bind(null, projectId, proposalId),
    emptyFormState,
  );
  const [declineState, declineAction] = useActionState(
    declineProposalAction.bind(null, projectId, proposalId),
    emptyFormState,
  );

  const error = acceptState.error ?? declineState.error;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <form action={acceptAction}>
          <SubmitButton pendingLabel="Hiring…">Accept proposal</SubmitButton>
        </form>
        <form
          action={declineAction}
          onSubmit={(event) => {
            if (!window.confirm(`Decline this proposal from ${freelancerName}?`)) {
              event.preventDefault();
            }
          }}
        >
          <SubmitButton variant="outline" pendingLabel="Declining…">
            Decline
          </SubmitButton>
        </form>
        <p className="text-xs text-muted-foreground">
          Accepting hires this freelancer and declines every other open proposal.
        </p>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}
