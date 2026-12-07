"use client";

import { useActionState } from "react";

import { emptyFormState, type FormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

type BoundAction = (prev: FormState, formData: FormData) => Promise<FormState>;

export function WithdrawButton({
  action,
  label = "Withdraw",
  confirmText = "Withdraw this submission? This cannot be undone.",
}: {
  action: BoundAction;
  label?: string;
  confirmText?: string;
}) {
  const [state, formAction] = useActionState(action, emptyFormState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
      className="space-y-2"
    >
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <SubmitButton variant="outline" pendingLabel="Withdrawing…">
        {label}
      </SubmitButton>
    </form>
  );
}
