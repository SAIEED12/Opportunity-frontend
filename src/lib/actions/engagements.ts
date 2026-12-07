"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import {
  engagementTermsSchema,
  fieldErrorsOf,
  milestoneSchema,
  reviewSchema,
} from "@/lib/validation";

const MILESTONE_STATUSES = ["PENDING", "SUBMITTED", "DONE"] as const;

function backTo(engagementId: string, params: Record<string, string>) {
  const query = new URLSearchParams(params).toString();
  return `/engagements/${engagementId}${query ? `?${query}` : ""}`;
}

export async function updateTermsAction(
  engagementId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const values = { agreedTerms: String(formData.get("agreedTerms") ?? "") };
  const parsed = engagementTermsSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/engagements/${engagementId}/terms`, {
    method: "PATCH",
    token: session.token,
    body: { agreedTerms: parsed.data.agreedTerms },
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath(`/engagements/${engagementId}`);
  return { success: "Terms saved.", values };
}

export async function addMilestoneAction(
  engagementId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const values = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    dueDate: String(formData.get("dueDate") ?? ""),
  };
  const parsed = milestoneSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/engagements/${engagementId}/milestones`, {
    method: "POST",
    token: session.token,
    body: {
      title: parsed.data.title,
      dueDate: parsed.data.dueDate,
      ...(parsed.data.description ? { description: parsed.data.description } : {}),
    },
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath(`/engagements/${engagementId}`);
  return { success: "Milestone added." };
}

export async function updateMilestoneStatusAction(
  milestoneId: string,
  engagementId: string,
  formData: FormData,
): Promise<void> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const status = String(formData.get("status") ?? "");
  if (!MILESTONE_STATUSES.includes(status as (typeof MILESTONE_STATUSES)[number])) {
    redirect(backTo(engagementId, { error: "Choose a valid milestone status." }));
  }

  const result = await api(`/milestones/${milestoneId}`, {
    method: "PATCH",
    token: session.token,
    body: { status },
  });

  revalidatePath(`/engagements/${engagementId}`);
  redirect(
    result.ok
      ? backTo(engagementId, { updated: "1" })
      : backTo(engagementId, { error: result.message }),
  );
}

export async function deleteMilestoneAction(
  milestoneId: string,
  engagementId: string,
): Promise<void> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const result = await api(`/milestones/${milestoneId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath(`/engagements/${engagementId}`);
  redirect(
    result.ok
      ? backTo(engagementId, { removed: "1" })
      : backTo(engagementId, { error: result.message }),
  );
}

export async function completeEngagementAction(engagementId: string): Promise<void> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const result = await api(`/engagements/${engagementId}/complete`, {
    method: "PATCH",
    token: session.token,
  });

  revalidatePath("/engagements");
  revalidatePath(`/engagements/${engagementId}`);
  redirect(
    result.ok
      ? backTo(engagementId, { completed: "1" })
      : backTo(engagementId, { error: result.message }),
  );
}

export async function createReviewAction(
  engagementId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/engagements/${engagementId}`);

  const values = {
    rating: String(formData.get("rating") ?? ""),
    comment: String(formData.get("comment") ?? ""),
  };
  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/engagements/${engagementId}/reviews`, {
    method: "POST",
    token: session.token,
    body: {
      rating: parsed.data.rating,
      ...(parsed.data.comment ? { comment: parsed.data.comment } : {}),
    },
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath(`/engagements/${engagementId}`);
  return { success: "Review submitted." };
}
