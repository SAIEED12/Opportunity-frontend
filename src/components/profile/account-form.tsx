"use client";

import { useActionState } from "react";

import { saveAccountAction } from "@/lib/actions/profile";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function AccountForm({
  defaultFullName,
  defaultEmail,
}: {
  defaultFullName: string;
  defaultEmail: string;
}) {
  const [state, action] = useActionState(saveAccountAction, emptyFormState);

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field label="Full name" htmlFor="fullName" required error={state.fieldErrors?.fullName}>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          defaultValue={state.values?.fullName ?? defaultFullName}
          aria-invalid={Boolean(state.fieldErrors?.fullName)}
        />
      </Field>

      <Field
        label="Email"
        htmlFor="email"
        hint="Changing this needs a re-login"
        required
        error={state.fieldErrors?.email}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email ?? defaultEmail}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
      </Field>

      <SubmitButton pendingLabel="Saving…">Save account</SubmitButton>
    </form>
  );
}
