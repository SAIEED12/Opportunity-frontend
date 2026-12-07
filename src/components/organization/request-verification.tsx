"use client";

import { useActionState } from "react";

import { requestVerificationAction } from "@/lib/actions/organization";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function RequestVerification({ orgId }: { orgId: string }) {
  const [state, action] = useActionState(
    requestVerificationAction.bind(null, orgId),
    emptyFormState,
  );

  return (
    <form action={action} className="space-y-2">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}
      <SubmitButton variant="outline" pendingLabel="Requesting…">
        Request verification
      </SubmitButton>
    </form>
  );
}
