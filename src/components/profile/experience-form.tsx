"use client";

import { useActionState, useEffect, useState } from "react";

import { saveExperienceAction } from "@/lib/actions/profile";
import { emptyFormState } from "@/lib/form-state";
import type { Experience } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ExperienceForm({
  experience,
  onDone,
}: {
  experience?: Experience | null;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    saveExperienceAction.bind(null, experience?.id ?? null),
    emptyFormState,
  );
  const [isCurrent, setIsCurrent] = useState(
    Boolean(experience?.isCurrent ?? state.values?.isCurrent === "1"),
  );

  useEffect(() => {
    if (state.success) onDone();
  }, [state.success, onDone]);

  const defaults = {
    jobTitle: experience?.jobTitle ?? "",
    organization: experience?.organization ?? "",
    employmentType: experience?.employmentType ?? "",
    location: experience?.location ?? "",
    startDate: experience?.startDate?.slice(0, 10) ?? "",
    endDate: experience?.endDate?.slice(0, 10) ?? "",
    description: experience?.description ?? "",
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
          label="Job title"
          htmlFor="experience-job-title"
          required
          error={state.fieldErrors?.jobTitle}
        >
          <Input
            id="experience-job-title"
            name="jobTitle"
            placeholder="Frontend Developer"
            defaultValue={value("jobTitle")}
            aria-invalid={Boolean(state.fieldErrors?.jobTitle)}
          />
        </Field>
        <Field
          label="Organization"
          htmlFor="experience-organization"
          required
          error={state.fieldErrors?.organization}
        >
          <Input
            id="experience-organization"
            name="organization"
            placeholder="Company or client"
            defaultValue={value("organization")}
            aria-invalid={Boolean(state.fieldErrors?.organization)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Employment type"
          htmlFor="experience-employment-type"
          hint="Optional"
          error={state.fieldErrors?.employmentType}
        >
          <Input
            id="experience-employment-type"
            name="employmentType"
            placeholder="Full-time, contract, freelance"
            defaultValue={value("employmentType")}
            aria-invalid={Boolean(state.fieldErrors?.employmentType)}
          />
        </Field>
        <Field
          label="Location"
          htmlFor="experience-location"
          hint="Optional"
          error={state.fieldErrors?.location}
        >
          <Input
            id="experience-location"
            name="location"
            placeholder="City, Country or Remote"
            defaultValue={value("location")}
            aria-invalid={Boolean(state.fieldErrors?.location)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Start date"
          htmlFor="experience-start-date"
          required
          error={state.fieldErrors?.startDate}
        >
          <Input
            id="experience-start-date"
            name="startDate"
            type="date"
            defaultValue={value("startDate")}
            aria-invalid={Boolean(state.fieldErrors?.startDate)}
          />
        </Field>
        <Field
          label="End date"
          htmlFor="experience-end-date"
          hint={isCurrent ? "Current role" : "Optional"}
          error={state.fieldErrors?.endDate}
        >
          <Input
            id="experience-end-date"
            name="endDate"
            type="date"
            disabled={isCurrent}
            defaultValue={value("endDate")}
            aria-invalid={Boolean(state.fieldErrors?.endDate)}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground/80">
        <input
          type="checkbox"
          name="isCurrent"
          value="1"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          className="size-4 accent-primary"
        />
        I currently work here
      </label>

      <Field
        label="Description"
        htmlFor="experience-description"
        hint="Optional"
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="experience-description"
          name="description"
          placeholder="What you owned and shipped in this role."
          defaultValue={value("description")}
          aria-invalid={Boolean(state.fieldErrors?.description)}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton pendingLabel="Saving…">
          {experience ? "Save changes" : "Add experience"}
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
