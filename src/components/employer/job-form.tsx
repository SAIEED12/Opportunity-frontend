"use client";

import { useActionState } from "react";

import { createJobAction, updateJobAction } from "@/lib/actions/employer";
import { emptyFormState } from "@/lib/form-state";
import { JOB_TYPES } from "@/lib/validation";
import { humanize } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function JobForm({
  mode,
  orgId,
  jobId,
  defaults,
}: {
  mode: "create" | "update";
  orgId?: string;
  jobId?: string;
  defaults?: {
    title: string;
    description: string;
    jobType: string;
    location: string;
    deadline: string;
  };
}) {
  const action =
    mode === "create"
      ? createJobAction.bind(null, orgId ?? "")
      : updateJobAction.bind(null, jobId ?? "");
  const [state, formAction] = useActionState(action, emptyFormState);
  const value = (key: keyof NonNullable<typeof defaults>) =>
    state.values?.[key] ?? defaults?.[key] ?? "";

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field label="Job title" htmlFor="title" required error={state.fieldErrors?.title}>
        <Input
          id="title"
          name="title"
          placeholder="Frontend Developer"
          defaultValue={value("title")}
          aria-invalid={Boolean(state.fieldErrors?.title)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Job type" htmlFor="jobType" required error={state.fieldErrors?.jobType}>
          <Select id="jobType" name="jobType" defaultValue={value("jobType") || "FULL_TIME"}>
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {humanize(type)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location" htmlFor="location" required error={state.fieldErrors?.location}>
          <Input
            id="location"
            name="location"
            placeholder="City, Country or Remote"
            defaultValue={value("location")}
            aria-invalid={Boolean(state.fieldErrors?.location)}
          />
        </Field>
      </div>

      <Field
        label="Application deadline"
        htmlFor="deadline"
        hint="Optional · must be future"
        error={state.fieldErrors?.deadline}
      >
        <Input
          id="deadline"
          name="deadline"
          type="date"
          defaultValue={value("deadline")}
          aria-invalid={Boolean(state.fieldErrors?.deadline)}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="description"
        hint="At least 10 characters"
        required
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="description"
          name="description"
          className="min-h-40"
          placeholder="Responsibilities, requirements, how to apply."
          defaultValue={value("description")}
          aria-invalid={Boolean(state.fieldErrors?.description)}
        />
      </Field>

      {mode === "create" && (
        <label className="flex items-start gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
          <input type="checkbox" name="publish" value="1" className="mt-0.5" />
          <span>
            <span className="font-medium text-ink">Publish immediately</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Otherwise it is saved as a draft and stays off the public board.
            </span>
          </span>
        </label>
      )}

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Create job" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
