"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction } from "@/lib/actions/auth";
import { emptyFormState } from "@/lib/form-state";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    value: "JOB_SEEKER",
    title: "Job seeker",
    description: "Apply for jobs, build a profile, send proposals.",
  },
  {
    value: "EMPLOYER",
    title: "Employer / client",
    description: "Post jobs and projects, review applicants.",
  },
];

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, emptyFormState);
  const selectedRole = state.values?.role ?? "JOB_SEEKER";

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">I am joining as</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className={cn(
                "cursor-pointer rounded-md border bg-card p-3 text-sm transition-colors",
                "has-checked:border-ink has-checked:ring-2 has-checked:ring-ink/15",
                "border-border hover:bg-muted/60",
              )}
            >
              <input
                type="radio"
                name="role"
                value={role.value}
                defaultChecked={selectedRole === role.value}
                className="sr-only"
              />
              <span className="font-medium text-ink">{role.title}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {role.description}
              </span>
            </label>
          ))}
        </div>
        {state.fieldErrors?.role && (
          <p className="text-xs font-medium text-destructive">{state.fieldErrors.role}</p>
        )}
      </fieldset>

      <Field label="Full name" htmlFor="fullName" required error={state.fieldErrors?.fullName}>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          placeholder="Nusrat Jahan"
          defaultValue={state.values?.fullName}
          aria-invalid={Boolean(state.fieldErrors?.fullName)}
        />
      </Field>

      <Field label="Email" htmlFor="email" required error={state.fieldErrors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={state.values?.email}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" htmlFor="password" required error={state.fieldErrors?.password}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(state.fieldErrors?.password)}
          />
        </Field>
        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          required
          error={state.fieldErrors?.confirmPassword}
        >
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
          />
        </Field>
      </div>

      <SubmitButton className="w-full" pendingLabel="Creating account…">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-ink underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
