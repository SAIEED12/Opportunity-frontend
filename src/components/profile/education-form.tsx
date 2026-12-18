"use client";

import { useActionState, useEffect } from "react";

import { saveEducationAction } from "@/lib/actions/profile";
import { emptyFormState } from "@/lib/form-state";
import type { Education } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function EducationForm({
  education,
  onDone,
}: {
  education?: Education | null;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    saveEducationAction.bind(null, education?.id ?? null),
    emptyFormState,
  );

  useEffect(() => {
    if (state.success) onDone();
  }, [state.success, onDone]);

  const defaults = {
    degree: education?.degree ?? "",
    institution: education?.institution ?? "",
    fieldOfStudy: education?.fieldOfStudy ?? "",
    startDate: education?.startDate?.slice(0, 10) ?? "",
    endDate: education?.endDate?.slice(0, 10) ?? "",
    grade: education?.grade ?? "",
    description: education?.description ?? "",
  };
  const value = (key: keyof typeof defaults) =>
    state.values?.[key] ?? defaults[key];

  return (
    <form
      action={formAction}
      className="mt-4 space-y-4 rounded-md border border-border bg-card p-4"
      noValidate
    >
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Degree"
          htmlFor="education-degree"
          required
          error={state.fieldErrors?.degree}
        >
          <Input
            id="education-degree"
            name="degree"
            placeholder="BSc Computer Science"
            defaultValue={value("degree")}
            aria-invalid={Boolean(state.fieldErrors?.degree)}
          />
        </Field>
        <Field
          label="Institution"
          htmlFor="education-institution"
          required
          error={state.fieldErrors?.institution}
        >
          <Input
            id="education-institution"
            name="institution"
            placeholder="University or school"
            defaultValue={value("institution")}
            aria-invalid={Boolean(state.fieldErrors?.institution)}
          />
        </Field>
      </div>

      <Field
        label="Field of study"
        htmlFor="education-field-of-study"
        hint="Optional"
        error={state.fieldErrors?.fieldOfStudy}
      >
        <Input
          id="education-field-of-study"
          name="fieldOfStudy"
          placeholder="Software engineering"
          defaultValue={value("fieldOfStudy")}
          aria-invalid={Boolean(state.fieldErrors?.fieldOfStudy)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="Start date"
          htmlFor="education-start-date"
          hint="Optional"
          error={state.fieldErrors?.startDate}
        >
          <Input
            id="education-start-date"
            name="startDate"
            type="date"
            defaultValue={value("startDate")}
            aria-invalid={Boolean(state.fieldErrors?.startDate)}
          />
        </Field>
        <Field
          label="End date"
          htmlFor="education-end-date"
          hint="Optional"
          error={state.fieldErrors?.endDate}
        >
          <Input
            id="education-end-date"
            name="endDate"
            type="date"
            defaultValue={value("endDate")}
            aria-invalid={Boolean(state.fieldErrors?.endDate)}
          />
        </Field>
        <Field
          label="Grade"
          htmlFor="education-grade"
          hint="Optional"
          error={state.fieldErrors?.grade}
        >
          <Input
            id="education-grade"
            name="grade"
            placeholder="3.8 GPA or First class"
            defaultValue={value("grade")}
            aria-invalid={Boolean(state.fieldErrors?.grade)}
          />
        </Field>
      </div>

      <Field
        label="Description"
        htmlFor="education-description"
        hint="Optional"
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="education-description"
          name="description"
          placeholder="Focus areas, thesis, or activities."
          defaultValue={value("description")}
          aria-invalid={Boolean(state.fieldErrors?.description)}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton pendingLabel="Saving…">
          {education ? "Save changes" : "Add education"}
        </SubmitButton>
        <button
          type="button"
          onClick={onDone}
          className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
