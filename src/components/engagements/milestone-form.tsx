"use client";

import { useActionState } from "react";

import { addMilestoneAction } from "@/lib/actions/engagements";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function MilestoneForm({ engagementId }: { engagementId: string }) {
  const [state, action] = useActionState(
    addMilestoneAction.bind(null, engagementId),
    emptyFormState,
  );

  return (
    <form action={action} className="space-y-3" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field label="Milestone" htmlFor="title" required error={state.fieldErrors?.title}>
        <Input
          id="title"
          name="title"
          placeholder="Deliver the first design draft"
          defaultValue={state.values?.title ?? ""}
          aria-invalid={Boolean(state.fieldErrors?.title)}
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <Field
          label="Note"
          htmlFor="description"
          hint="Optional"
          error={state.fieldErrors?.description}
        >
          <Textarea
            id="description"
            name="description"
            className="min-h-20"
            placeholder="What counts as done."
            defaultValue={state.values?.description ?? ""}
          />
        </Field>
        <Field label="Due date" htmlFor="dueDate" required error={state.fieldErrors?.dueDate}>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={state.values?.dueDate ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.dueDate)}
          />
        </Field>
      </div>

      <SubmitButton variant="outline" pendingLabel="Adding…">
        Add milestone
      </SubmitButton>
    </form>
  );
}
