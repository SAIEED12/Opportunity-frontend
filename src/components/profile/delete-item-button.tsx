"use client";

import { Trash2 } from "lucide-react";

import { SubmitButton } from "@/components/ui/submit-button";

/** Compact delete control with a confirmation prompt. */
export function DeleteItemButton({
  action,
  confirmText,
  label = "Delete",
}: {
  action: () => Promise<void>;
  confirmText: string;
  label?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <SubmitButton
        variant="outline"
        pendingLabel="Deleting…"
        className="h-9 px-3 text-xs text-crimson hover:bg-crimson/10 hover:text-crimson"
      >
        <Trash2 aria-hidden />
        {label}
      </SubmitButton>
    </form>
  );
}
