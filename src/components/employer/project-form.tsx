"use client";

import { useActionState } from "react";

import { createProjectAction, updateProjectAction } from "@/lib/actions/projects";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProjectForm({
  mode,
  projectId,
  defaults,
}: {
  mode: "create" | "update";
  projectId?: string;
  defaults?: {
    title: string;
    description: string;
    projectType: string;
    budgetMin: string;
    budgetMax: string;
    currency: string;
    deadline: string;
  };
}) {
  const action =
    mode === "create"
      ? createProjectAction
      : updateProjectAction.bind(null, projectId ?? "");
  const [state, formAction] = useActionState(action, emptyFormState);
  const value = (key: keyof NonNullable<typeof defaults>) =>
    state.values?.[key] ?? defaults?.[key] ?? "";

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field label="Project title" htmlFor="title" required error={state.fieldErrors?.title}>
        <Input
          id="title"
          name="title"
          placeholder="Build a landing page"
          defaultValue={value("title")}
          aria-invalid={Boolean(state.fieldErrors?.title)}
        />
      </Field>

      <Field
        label="Brief"
        htmlFor="description"
        hint="At least 20 characters"
        required
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="description"
          name="description"
          className="min-h-36"
          placeholder="Scope, deliverables, and what a good proposal should cover."
          defaultValue={value("description")}
          aria-invalid={Boolean(state.fieldErrors?.description)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Pricing" htmlFor="projectType" required error={state.fieldErrors?.projectType}>
          <Select id="projectType" name="projectType" defaultValue={value("projectType") || "FIXED_PRICE"}>
            <option value="FIXED_PRICE">Fixed price</option>
            <option value="HOURLY">Hourly</option>
          </Select>
        </Field>
        <Field label="Min budget" htmlFor="budgetMin" error={state.fieldErrors?.budgetMin}>
          <Input
            id="budgetMin"
            name="budgetMin"
            type="number"
            min="0"
            step="0.01"
            placeholder="5000"
            defaultValue={value("budgetMin")}
          />
        </Field>
        <Field label="Max budget" htmlFor="budgetMax" error={state.fieldErrors?.budgetMax}>
          <Input
            id="budgetMax"
            name="budgetMax"
            type="number"
            min="0"
            step="0.01"
            placeholder="15000"
            defaultValue={value("budgetMax")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Currency" htmlFor="currency" hint="ISO code, e.g. USD" error={state.fieldErrors?.currency}>
          <Input id="currency" name="currency" maxLength={3} placeholder="USD" defaultValue={value("currency")} />
        </Field>
        <Field label="Deadline" htmlFor="deadline" hint="Optional" error={state.fieldErrors?.deadline}>
          <Input id="deadline" name="deadline" type="date" defaultValue={value("deadline")} />
        </Field>
      </div>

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
        {mode === "create" ? "Create project" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
