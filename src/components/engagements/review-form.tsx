"use client";

import { useActionState } from "react";

import { createReviewAction } from "@/lib/actions/engagements";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ReviewForm({ engagementId }: { engagementId: string }) {
  const [state, action] = useActionState(
    createReviewAction.bind(null, engagementId),
    emptyFormState,
  );
  const done = Boolean(state.success);

  return (
    <form action={action} className="space-y-3" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      {!done && (
        <>
          <Field label="Rating" htmlFor="rating" required error={state.fieldErrors?.rating}>
            <Select
              id="rating"
              name="rating"
              defaultValue={state.values?.rating ?? "5"}
              aria-invalid={Boolean(state.fieldErrors?.rating)}
            >
              <option value="5">5 · Excellent</option>
              <option value="4">4 · Good</option>
              <option value="3">3 · Fair</option>
              <option value="2">2 · Poor</option>
              <option value="1">1 · Bad</option>
            </Select>
          </Field>

          <Field
            label="Comment"
            htmlFor="comment"
            hint="Optional"
            error={state.fieldErrors?.comment}
          >
            <Textarea
              id="comment"
              name="comment"
              className="min-h-24"
              placeholder="How did the collaboration go?"
              defaultValue={state.values?.comment ?? ""}
            />
          </Field>

          <SubmitButton variant="outline" pendingLabel="Submitting…">
            Submit review
          </SubmitButton>
        </>
      )}
    </form>
  );
}
