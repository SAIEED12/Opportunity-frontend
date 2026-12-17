"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import type { SavedOpportunityTargetType } from "@/lib/types";

/** Only allow same-site paths as the post-action return target. */
function safeReturnPath(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/saved";
}

function revalidateSaved(returnPath: string) {
  revalidatePath(returnPath);
  revalidatePath("/saved");
  revalidatePath("/dashboard");
}

export async function saveOpportunityAction(
  targetType: SavedOpportunityTargetType,
  targetId: string,
  returnPath: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;

  const next = safeReturnPath(returnPath);
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!session.user.roles.includes("JOB_SEEKER")) {
    return { error: "Only job seeker accounts can save opportunities." };
  }

  const result = await api("/saved-opportunities", {
    method: "POST",
    token: session.token,
    body: { targetType, targetId },
  });

  // 409 means a stale tab tried to save it twice; the refreshed page shows Saved.
  if (!result.ok && result.status !== 409) {
    return { error: result.message };
  }

  revalidateSaved(next);
  return { success: result.ok ? "Saved." : "Already in your saved list." };
}

export async function unsaveOpportunityAction(
  savedId: string,
  returnPath: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;

  const next = safeReturnPath(returnPath);
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);

  const result = await api(`/saved-opportunities/${savedId}`, {
    method: "DELETE",
    token: session.token,
  });

  // 404 means the row is already gone; refreshing is the right outcome.
  if (!result.ok && result.status !== 404) {
    return { error: result.message };
  }

  revalidateSaved(next);
  return { success: "Removed from saved." };
}
