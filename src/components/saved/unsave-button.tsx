"use client";

import { useActionState } from "react";
import { BookmarkMinus } from "lucide-react";

import { emptyFormState } from "@/lib/form-state";
import { unsaveOpportunityAction } from "@/lib/actions/saved";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

/** Removes one row from the saved list without leaving the page. */
export function UnsaveButton({
  savedId,
  returnPath,
  label = "Remove",
}: {
  savedId: string;
  returnPath: string;
  label?: string;
}) {
  const action = unsaveOpportunityAction.bind(null, savedId, returnPath);
  const [state, formAction] = useActionState(action, emptyFormState);

  return (
    <form action={formAction} className="inline-flex flex-col items-end">
      <SubmitButton
        variant="outline"
        pendingLabel="Removing..."
        className="h-11 px-3 text-xs"
      >
        <BookmarkMinus aria-hidden />
        {label}
      </SubmitButton>
      {state.error && (
        <Alert tone="error" className="mt-2">
          {state.error}
        </Alert>
      )}
    </form>
  );
}
