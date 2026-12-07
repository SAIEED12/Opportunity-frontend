"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import { accountSchema, fieldErrorsOf, profileSchema } from "@/lib/validation";

/** Drops empty optional fields so the API never validates `""` as a URL. */
function compactProfile(input: {
  headline?: string;
  bio?: string;
  location?: string;
  resumeUrl?: string;
}) {
  const payload: Record<string, string> = {};
  for (const key of ["headline", "bio", "location", "resumeUrl"] as const) {
    const value = input[key]?.trim();
    if (value) payload[key] = value;
  }
  return payload;
}

export async function saveProfileAction(
  mode: "create" | "update",
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const values = {
    headline: String(formData.get("headline") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    location: String(formData.get("location") ?? ""),
    resumeUrl: String(formData.get("resumeUrl") ?? ""),
  };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const payload = compactProfile(parsed.data);
  const result = await api(mode === "create" ? "/profiles" : "/profiles/me", {
    method: mode === "create" ? "POST" : "PATCH",
    token: session.token,
    body: payload,
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/profile");
  return {
    success:
      mode === "create"
        ? "Professional profile created."
        : "Professional profile updated.",
    values,
  };
}

export async function saveAccountAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsed = accountSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/users/${session.user.id}`, {
    method: "PATCH",
    token: session.token,
    body: parsed.data,
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/profile");
  const emailChanged = parsed.data.email !== session.user.email;
  return {
    success: emailChanged
      ? "Account updated. Log out and back in to refresh the email in your session."
      : "Account updated.",
    values,
  };
}
