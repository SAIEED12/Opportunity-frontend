"use client";

import { useActionState, useEffect } from "react";

import { savePortfolioItemAction } from "@/lib/actions/profile";
import { emptyFormState } from "@/lib/form-state";
import type { PortfolioItem } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function PortfolioForm({
  item,
  onDone,
}: {
  item?: PortfolioItem | null;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    savePortfolioItemAction.bind(null, item?.id ?? null),
    emptyFormState,
  );

  useEffect(() => {
    if (state.success) onDone();
  }, [state.success, onDone]);

  const defaults = {
    title: item?.title ?? "",
    description: item?.description ?? "",
    projectUrl: item?.projectUrl ?? "",
    repositoryUrl: item?.repositoryUrl ?? "",
    technologies: item?.technologies?.join(", ") ?? "",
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

      <Field
        label="Project title"
        htmlFor="portfolio-title"
        required
        error={state.fieldErrors?.title}
      >
        <Input
          id="portfolio-title"
          name="title"
          placeholder="Design system rebuild"
          defaultValue={value("title")}
          aria-invalid={Boolean(state.fieldErrors?.title)}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="portfolio-description"
        hint="Optional"
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="portfolio-description"
          name="description"
          placeholder="The problem, your role, and the result."
          defaultValue={value("description")}
          aria-invalid={Boolean(state.fieldErrors?.description)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Project link"
          htmlFor="portfolio-project-url"
          hint="Public URL"
          error={state.fieldErrors?.projectUrl}
        >
          <Input
            id="portfolio-project-url"
            name="projectUrl"
            type="url"
            placeholder="https://…"
            defaultValue={value("projectUrl")}
            aria-invalid={Boolean(state.fieldErrors?.projectUrl)}
          />
        </Field>
        <Field
          label="Repository link"
          htmlFor="portfolio-repository-url"
          hint="Public URL"
          error={state.fieldErrors?.repositoryUrl}
        >
          <Input
            id="portfolio-repository-url"
            name="repositoryUrl"
            type="url"
            placeholder="https://github.com/…"
            defaultValue={value("repositoryUrl")}
            aria-invalid={Boolean(state.fieldErrors?.repositoryUrl)}
          />
        </Field>
      </div>

      <Field
        label="Technologies"
        htmlFor="portfolio-technologies"
        hint="Comma-separated"
        error={state.fieldErrors?.technologies}
      >
        <Input
          id="portfolio-technologies"
          name="technologies"
          placeholder="React, TypeScript, Postgres"
          defaultValue={value("technologies")}
          aria-invalid={Boolean(state.fieldErrors?.technologies)}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton pendingLabel="Saving…">
          {item ? "Save changes" : "Add portfolio item"}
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
