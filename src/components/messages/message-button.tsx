"use client";

import { useActionState } from "react";
import { MessageCircle } from "lucide-react";

import { openConversationAction } from "@/lib/actions/messages";
import { emptyFormState } from "@/lib/form-state";
import type { ConversationContextType } from "@/lib/types";
import { SubmitButton } from "@/components/ui/submit-button";

export function MessageButton({
  contextType,
  contextId,
  label = "Message",
  variant = "outline",
  className,
}: {
  contextType: ConversationContextType;
  contextId: string;
  label?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  className?: string;
}) {
  const [state, action] = useActionState(
    openConversationAction.bind(null, contextType, contextId),
    emptyFormState,
  );

  return (
    <form action={action} className="inline-flex flex-col gap-1">
      <SubmitButton
        variant={variant}
        pendingLabel="Opening…"
        className={className}
      >
        <MessageCircle className="size-4" aria-hidden />
        {label}
      </SubmitButton>
      {state.error && (
        <span role="alert" className="max-w-64 text-xs text-destructive">
          {state.error}
        </span>
      )}
    </form>
  );
}
