"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import { applySchema, fieldErrorsOf, proposalSchemaFor } from "@/lib/validation";

export async function applyAction(
  jobId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/jobs/${jobId}`);

  const values = {
    resumeUrl: String(formData.get("resumeUrl") ?? ""),
    coverLetter: String(formData.get("coverLetter") ?? ""),
  };
  const parsed = applySchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/jobs/${jobId}/applications`, {
    method: "POST",
    token: session.token,
    body: parsed.data,
  });

  if (!result.ok) {
    const fieldErrors = result.fieldErrors
      ? Object.fromEntries(
          Object.entries(result.fieldErrors).map(([field, messages]) => [field, messages[0]]),
        )
      : undefined;
    return { error: result.message, fieldErrors, values };
  }

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/applications");
  redirect("/applications?applied=1");
}

export async function proposalAction(
  projectId: string,
  projectType: "HOURLY" | "FIXED_PRICE",
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/projects/${projectId}`);

  const values = {
    coverLetter: String(formData.get("coverLetter") ?? ""),
    proposedAmount: String(formData.get("proposedAmount") ?? ""),
    proposedRate: String(formData.get("proposedRate") ?? ""),
  };
  const parsed = proposalSchemaFor(projectType).safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const body: { coverLetter: string; proposedAmount: number; proposedRate?: number } = {
    coverLetter: parsed.data.coverLetter,
    proposedAmount: parsed.data.proposedAmount,
  };
  if (typeof parsed.data.proposedRate === "number") {
    body.proposedRate = parsed.data.proposedRate;
  }

  const result = await api(`/projects/${projectId}/proposals`, {
    method: "POST",
    token: session.token,
    body,
  });

  if (!result.ok) {
    const fieldErrors = result.fieldErrors
      ? Object.fromEntries(
          Object.entries(result.fieldErrors).map(([field, messages]) => [field, messages[0]]),
        )
      : undefined;
    return { error: result.message, fieldErrors, values };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/proposals");
  redirect("/proposals?submitted=1");
}
