"use client";

import { useActionState } from "react";

import { selectOrganizationAction } from "@/lib/actions/organization";
import { emptyFormState } from "@/lib/form-state";
import type { Organization } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function OrganizationPicker({
  organizations,
}: {
  organizations: Organization[];
}) {
  const [state, action] = useActionState(selectOrganizationAction, emptyFormState);

  return (
    <form action={action} className="space-y-3" noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <Field
        label="Use an existing organization"
        htmlFor="organizationId"
        hint="You must be its owner"
        error={state.fieldErrors?.organizationId}
      >
        <Input
          id="organizationId"
          name="organizationId"
          list="organization-options"
          placeholder="Paste the organization id"
          autoComplete="off"
        />
        <datalist id="organization-options">
          {organizations.map((organization) => (
            <option key={organization.id} value={organization.id}>
              {organization.name}
            </option>
          ))}
        </datalist>
      </Field>

      <SubmitButton variant="outline" pendingLabel="Checking…">
        Use this organization
      </SubmitButton>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Ownership is checked against the API before the choice is saved.
      </p>
    </form>
  );
}
