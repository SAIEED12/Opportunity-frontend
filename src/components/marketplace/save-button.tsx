"use client";

import { useActionState } from "react";
import { Bookmark } from "lucide-react";

import { emptyFormState } from "@/lib/form-state";
import type { SavedOpportunityTargetType } from "@/lib/types";
import {
  saveOpportunityAction,
  unsaveOpportunityAction,
} from "@/lib/actions/saved";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

/** Toggles a job or project in the signed-in seeker's saved list. */
export function SaveButton({
  targetType,
  targetId,
  savedId,
  returnPath,
  className,
}: {
  targetType: SavedOpportunityTargetType;
  targetId: string;
  savedId: string | null;
  returnPath: string;
  className?: string;
}) {
  const isSaved = Boolean(savedId);
  const action = savedId
    ? unsaveOpportunityAction.bind(null, savedId, returnPath)
    : saveOpportunityAction.bind(null, targetType, targetId, returnPath);
  const [state, formAction] = useActionState(action, emptyFormState);

  return (
    <form action={formAction} className={className}>
      <SubmitButton
        variant={isSaved ? "outline" : "default"}
        pendingLabel={isSaved ? "Removing..." : "Saving..."}
        className="w-full"
      >
        <Bookmark
          aria-hidden
          fill={isSaved ? "currentColor" : "none"}
        />
        {isSaved ? "Saved" : "Save opportunity"}
      </SubmitButton>
      {state.error && (
        <Alert tone="error" className="mt-2">
          {state.error}
        </Alert>
      )}
    </form>
  );
}
