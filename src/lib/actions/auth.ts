"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { SESSION_COOKIE, decodeJwt, homeForRole } from "@/lib/session";
import { fieldErrorsOf, loginSchema, registerSchema } from "@/lib/validation";

interface LoginResponse {
  accessToken?: string;
  tokenType?: string;
  user?: { id: string; fullName: string; email: string; role: string };
}

function firstFieldErrors(
  grouped: Record<string, string[]> | undefined,
): Record<string, string> | undefined {
  if (!grouped) return undefined;
  return Object.fromEntries(
    Object.entries(grouped).map(([field, messages]) => [field, messages[0]]),
  );
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values: { email } };
  }

  const result = await api<LoginResponse>("/auth/login", {
    method: "POST",
    body: parsed.data,
  });

  const token = result.data?.accessToken;
  if (!result.ok || !token) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values: { email },
    };
  }

  const payload = decodeJwt(token);
  const maxAge = Math.max(60, (payload?.exp ?? 0) - Math.floor(Date.now() / 1000));
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });

  const next = formData.get("next");
  const destination =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : homeForRole(payload?.roles ?? []);
  redirect(destination);
}

export async function registerAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? "JOB_SEEKER"),
  };
  const parsed = registerSchema.safeParse({
    ...values,
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const payload = {
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    password: parsed.data.password,
    role: parsed.data.role,
  };
  const result = await api("/auth/register", { method: "POST", body: payload });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  redirect(`/login?registered=1&email=${encodeURIComponent(values.email)}`);
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/");
}
