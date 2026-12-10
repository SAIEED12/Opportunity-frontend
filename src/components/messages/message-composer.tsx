"use client";

import { useActionState, useEffect, useRef } from "react";
import { Send } from "lucide-react";

import { sendMessageAction } from "@/lib/actions/messages";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function MessageComposer({ conversationId }: { conversationId: string }) {
  const [state, action] = useActionState(
    sendMessageAction.bind(null, conversationId),
    emptyFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={action}
      className="border-t border-border bg-card p-3"
    >
      {state.error && (
        <Alert tone="error" className="mb-2">
          {state.error}
        </Alert>
      )}

      <div className="flex items-end gap-2">
        <label htmlFor="content" className="sr-only">
          Message
        </label>
        <Textarea
          id="content"
          name="content"
          rows={2}
          required
          maxLength={5000}
          placeholder="Write a message…"
          className="min-h-11 resize-none"
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <SubmitButton pendingLabel="Sending…" className="shrink-0">
          <Send className="size-4" aria-hidden />
          Send
        </SubmitButton>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          Enter sends · Shift + Enter adds a line
        </p>
        <p role="status" className="text-[11px] text-moss">
          {state.success}
        </p>
      </div>
    </form>
  );
}
