"use client";

import { useActionState } from "react";

import { saveProfileAction } from "@/lib/actions/profile";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProfileForm({
  mode,
  defaults,
}: {
  mode: "create" | "update";
  defaults: {
    headline: string;
    bio: string;
    location: string;
    resumeUrl: string;
  };
}) {
  const [state, action] = useActionState(
    saveProfileAction.bind(null, mode),
    emptyFormState,
  );

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <Field
        label="Headline"
        htmlFor="headline"
        hint="Max 200 characters"
        error={state.fieldErrors?.headline}
      >
        <Input
          id="headline"
          name="headline"
          placeholder="Frontend developer · React & TypeScript"
          defaultValue={state.values?.headline ?? defaults.headline}
          aria-invalid={Boolean(state.fieldErrors?.headline)}
        />
      </Field>

      <Field
        label="Location"
        htmlFor="location"
        hint="Max 150 characters"
        error={state.fieldErrors?.location}
      >
        <Input
          id="location"
          name="location"
          placeholder="Dhaka, Bangladesh"
          defaultValue={state.values?.location ?? defaults.location}
          aria-invalid={Boolean(state.fieldErrors?.location)}
        />
      </Field>

      <Field label="About you" htmlFor="bio" error={state.fieldErrors?.bio}>
        <Textarea
          id="bio"
          name="bio"
          placeholder="What you build, the tools you use, and what you are looking for."
          defaultValue={state.values?.bio ?? defaults.bio}
          aria-invalid={Boolean(state.fieldErrors?.bio)}
        />
      </Field>

      <Field
        label="Resume link"
        htmlFor="resumeUrl"
        hint="Public URL"
        error={state.fieldErrors?.resumeUrl}
      >
        <Input
          id="resumeUrl"
          name="resumeUrl"
          type="url"
          placeholder="https://drive.google.com/…"
          defaultValue={state.values?.resumeUrl ?? defaults.resumeUrl}
          aria-invalid={Boolean(state.fieldErrors?.resumeUrl)}
        />
      </Field>

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Create profile" : "Save profile"}
      </SubmitButton>
    </form>
  );
}
