"use client";

import { useActionState } from "react";

import { updateTermsAction } from "@/lib/actions/engagements";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function TermsForm({
  engagementId,
  defaultTerms,
  editable,
}: {
  engagementId: string;
  defaultTerms: string;
  editable: boolean;
}) {
  const [state, action] = useActionState(
    updateTermsAction.bind(null, engagementId),
    emptyFormState,
  );

  return (
    <form action={action} className="space-y-3" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field
        label="Agreed terms"
        htmlFor="agreedTerms"
        hint="Up to 5000 characters"
        error={state.fieldErrors?.agreedTerms}
      >
        <Textarea
          id="agreedTerms"
          name="agreedTerms"
          className="min-h-32"
          placeholder="Scope, deliverables, payment schedule, revision limits…"
          defaultValue={state.values?.agreedTerms ?? defaultTerms}
          disabled={!editable}
          aria-invalid={Boolean(state.fieldErrors?.agreedTerms)}
        />
      </Field>

      {editable ? (
        <SubmitButton variant="outline" pendingLabel="Saving…">
          Save terms
        </SubmitButton>
      ) : (
        <p className="text-xs text-muted-foreground">
          Terms are locked once the engagement is no longer active.
        </p>
      )}
    </form>
  );
}
