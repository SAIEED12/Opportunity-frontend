"use client";

import { useActionState } from "react";

import { updateApplicationStatusAction } from "@/lib/actions/employer";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ApplicationReview({
  applicationId,
  status,
}: {
  applicationId: string;
  status: string;
}) {
  const [state, action] = useActionState(
    updateApplicationStatusAction.bind(null, applicationId),
    emptyFormState,
  );

  return (
    <form action={action} className="mt-3 space-y-3 border-t border-dashed border-border pt-3">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <div className="grid gap-2 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
        <Field label="New status" htmlFor={`status-${applicationId}`} required error={state.fieldErrors?.status}>
          <Select id={`status-${applicationId}`} name="status" defaultValue="REVIEWING">
            <option value="REVIEWING">Reviewing</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </Field>
        <Field label="Note" htmlFor={`note-${applicationId}`} hint="Optional">
          <Input
            id={`note-${applicationId}`}
            name="note"
            placeholder="Shortlisted for interview"
          />
        </Field>
        <SubmitButton variant="outline" pendingLabel="Updating…">
          Update
        </SubmitButton>
      </div>
      <p className="text-xs text-muted-foreground">
        Current status: <span className="font-mono">{status}</span>. Accepted and rejected are
        final.
      </p>
    </form>
  );
}
