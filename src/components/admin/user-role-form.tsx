"use client";

import { useActionState } from "react";

import { updateUserRoleAction } from "@/lib/actions/admin";
import { emptyFormState } from "@/lib/form-state";
import { ROLES } from "@/lib/validation";
import { humanize } from "@/lib/format";
import type { Role } from "@/lib/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { Select } from "@/components/ui/input";

export function UserRoleForm({
  userId,
  role,
  disabled,
}: {
  userId: string;
  role: Role;
  disabled?: boolean;
}) {
  const [state, action] = useActionState(
    updateUserRoleAction.bind(null, userId),
    emptyFormState,
  );

  if (disabled) {
    return (
      <p className="text-xs text-muted-foreground" title="Your session would carry the old role">
        You
      </p>
    );
  }

  return (
    <form action={action} className="space-y-1">
      <div className="flex items-center gap-1.5">
        <Select name="role" defaultValue={role} className="h-8 w-32 text-xs">
          {ROLES.map((option) => (
            <option key={option} value={option}>
              {humanize(option)}
            </option>
          ))}
        </Select>
        <SubmitButton variant="outline" pendingLabel="…">
          Set
        </SubmitButton>
      </div>
      {state.error && <p className="max-w-52 text-[11px] text-crimson">{state.error}</p>}
      {state.success && <p className="text-[11px] text-moss">{state.success}</p>}
    </form>
  );
}
