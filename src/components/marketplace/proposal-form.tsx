"use client";

import { useActionState } from "react";

import { emptyFormState, type FormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

type BoundAction = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ProposalForm({
  action,
  projectType,
  currency,
}: {
  action: BoundAction;
  projectType: "HOURLY" | "FIXED_PRICE";
  currency?: string;
}) {
  const [state, formAction] = useActionState(action, emptyFormState);
  const isHourly = projectType === "HOURLY";
  const currencyHint = currency?.trim() || undefined;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <Field
        label={isHourly ? "Total bid" : "Your bid"}
        htmlFor="proposedAmount"
        hint={currencyHint}
        required
        error={state.fieldErrors?.proposedAmount}
      >
        <Input
          id="proposedAmount"
          name="proposedAmount"
          type="number"
          min="0.01"
          step="0.01"
          placeholder={isHourly ? "80000" : "25000"}
          defaultValue={state.values?.proposedAmount}
          aria-invalid={Boolean(state.fieldErrors?.proposedAmount)}
        />
      </Field>

      {isHourly && (
        <Field
          label="Hourly rate"
          htmlFor="proposedRate"
          hint={currencyHint ? `${currencyHint} / hour` : undefined}
          required
          error={state.fieldErrors?.proposedRate}
        >
          <Input
            id="proposedRate"
            name="proposedRate"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="850"
            defaultValue={state.values?.proposedRate}
            aria-invalid={Boolean(state.fieldErrors?.proposedRate)}
          />
        </Field>
      )}

      <Field
        label="Proposal"
        htmlFor="coverLetter"
        hint="20–5000 characters"
        required
        error={state.fieldErrors?.coverLetter}
      >
        <Textarea
          id="coverLetter"
          name="coverLetter"
          placeholder="How you would approach this project, and relevant work."
          defaultValue={state.values?.coverLetter}
          aria-invalid={Boolean(state.fieldErrors?.coverLetter)}
        />
      </Field>

      <SubmitButton className="w-full" pendingLabel="Sending…">
        Send proposal
      </SubmitButton>
      <p className="text-xs leading-relaxed text-muted-foreground">
        One proposal per project. You can withdraw it until the client accepts it.
      </p>
    </form>
  );
}
