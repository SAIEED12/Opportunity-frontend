"use client";

import { useActionState } from "react";

import {
  createOrganizationAction,
  updateOrganizationAction,
} from "@/lib/actions/organization";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function OrganizationForm({
  mode,
  orgId,
  defaults,
}: {
  mode: "create" | "update";
  orgId?: string;
  defaults?: {
    name: string;
    description: string;
    website: string;
    logo: string;
    industry: string;
    location: string;
  };
}) {
  const action =
    mode === "create"
      ? createOrganizationAction
      : updateOrganizationAction.bind(null, orgId ?? "");
  const [state, formAction] = useActionState(action, emptyFormState);
  const value = (key: keyof NonNullable<typeof defaults>) =>
    state.values?.[key] ?? defaults?.[key] ?? "";

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field label="Organization name" htmlFor="name" required error={state.fieldErrors?.name}>
        <Input
          id="name"
          name="name"
          placeholder="TechCorp Bangladesh"
          defaultValue={value("name")}
          aria-invalid={Boolean(state.fieldErrors?.name)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Industry" htmlFor="industry" error={state.fieldErrors?.industry}>
          <Input
            id="industry"
            name="industry"
            placeholder="Software"
            defaultValue={value("industry")}
          />
        </Field>
        <Field label="Location" htmlFor="location" error={state.fieldErrors?.location}>
          <Input
            id="location"
            name="location"
            placeholder="Dhaka, Bangladesh"
            defaultValue={value("location")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Website" htmlFor="website" error={state.fieldErrors?.website}>
          <Input
            id="website"
            name="website"
            type="url"
            placeholder="https://example.com"
            defaultValue={value("website")}
            aria-invalid={Boolean(state.fieldErrors?.website)}
          />
        </Field>
        <Field label="Logo URL" htmlFor="logo" error={state.fieldErrors?.logo}>
          <Input
            id="logo"
            name="logo"
            type="url"
            placeholder="https://example.com/logo.png"
            defaultValue={value("logo")}
            aria-invalid={Boolean(state.fieldErrors?.logo)}
          />
        </Field>
      </div>

      <Field label="Description" htmlFor="description" error={state.fieldErrors?.description}>
        <Textarea
          id="description"
          name="description"
          placeholder="What your organization does."
          defaultValue={value("description")}
        />
      </Field>

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Create organization" : "Save organization"}
      </SubmitButton>
    </form>
  );
}
