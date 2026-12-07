"use client";

import { useActionState } from "react";

import { emptyFormState, type FormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

type BoundAction = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ApplyForm({ action }: { action: BoundAction }) {
  const [state, formAction] = useActionState(action, emptyFormState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <Field
        label="Resume link"
        htmlFor="resumeUrl"
        hint="Public URL"
        required
        error={state.fieldErrors?.resumeUrl}
      >
        <Input
          id="resumeUrl"
          name="resumeUrl"
          type="url"
          placeholder="https://drive.google.com/…"
          defaultValue={state.values?.resumeUrl}
          aria-invalid={Boolean(state.fieldErrors?.resumeUrl)}
        />
      </Field>

      <Field
        label="Cover letter"
        htmlFor="coverLetter"
        hint="10–5000 characters"
        required
        error={state.fieldErrors?.coverLetter}
      >
        <Textarea
          id="coverLetter"
          name="coverLetter"
          placeholder="Why are you a good fit for this role?"
          defaultValue={state.values?.coverLetter}
          aria-invalid={Boolean(state.fieldErrors?.coverLetter)}
        />
      </Field>

      <SubmitButton className="w-full" pendingLabel="Submitting…">
        Submit application
      </SubmitButton>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Your application is recorded with a status history. You can withdraw it
        before the employer decides.
      </p>
    </form>
  );
}
