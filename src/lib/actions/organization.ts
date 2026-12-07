"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession, ORG_COOKIE } from "@/lib/session";
import { fieldErrorsOf, organizationSchema } from "@/lib/validation";
import type { Organization } from "@/lib/types";

const ORG_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

async function rememberOrg(orgId: string) {
  const store = await cookies();
  store.set(ORG_COOKIE, orgId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ORG_COOKIE_MAX_AGE,
  });
}

function compact(input: Record<string, string | undefined>) {
  const payload: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const trimmed = value?.trim();
    if (trimmed) payload[key] = trimmed;
  }
  return payload;
}

function readOrgForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    website: String(formData.get("website") ?? ""),
    logo: String(formData.get("logo") ?? ""),
    industry: String(formData.get("industry") ?? ""),
    location: String(formData.get("location") ?? ""),
  };
}

export async function createOrganizationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/organization");

  const values = readOrgForm(formData);
  const parsed = organizationSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api<Organization>("/organizations", {
    method: "POST",
    token: session.token,
    body: compact(parsed.data),
  });

  if (!result.ok || !result.data?.id) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  await rememberOrg(result.data.id);
  revalidatePath("/organization");
  redirect("/organization?created=1");
}

export async function updateOrganizationAction(
  orgId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/organization");

  const values = readOrgForm(formData);
  const parsed = organizationSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/organizations/${orgId}`, {
    method: "PATCH",
    token: session.token,
    body: compact(parsed.data),
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/organization");
  return { success: "Organization updated.", values };
}

export async function selectOrganizationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/organization");

  const orgId = String(formData.get("organizationId") ?? "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orgId)) {
    return { error: "Enter a valid organization id." };
  }

  const org = await api<Organization>(`/organizations/${orgId}`);
  if (!org.ok) {
    return { error: "No organization exists with that id." };
  }

  // Ownership probe: 403 = not owner, 200/404 = owner (no verification request yet).
  const probe = await api(`/organizations/${orgId}/verification`, {
    token: session.token,
  });
  if (probe.status === 403) {
    return { error: "You are not the owner of that organization." };
  }

  await rememberOrg(orgId);
  revalidatePath("/organization");
  redirect("/organization?selected=1");
}

export async function forgetOrganizationAction(): Promise<void> {
  const store = await cookies();
  store.delete(ORG_COOKIE);
  revalidatePath("/organization");
  redirect("/organization");
}

export async function requestVerificationAction(
  orgId: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;
  const session = await getSession();
  if (!session) redirect("/login?next=/organization");

  const result = await api(`/organizations/${orgId}/verification`, {
    method: "POST",
    token: session.token,
  });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath("/organization");
  return { success: "Verification requested. An admin reviews it from the dashboard." };
}
