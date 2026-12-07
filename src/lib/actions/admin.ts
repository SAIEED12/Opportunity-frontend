"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import { fieldErrorsOf, roleSchema } from "@/lib/validation";

async function requireAdmin(next: string) {
  const session = await getSession();
  if (!session) redirect(`/login?next=${next}`);
  if (!session.user.roles.includes("ADMIN")) redirect("/dashboard?denied=1");
  return session;
}

export async function updateUserRoleAction(
  userId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin("/admin/users");

  if (userId === session.user.id) {
    return {
      error:
        "You cannot change your own role here. Your session token would carry the old role until you log in again.",
    };
  }

  const values = { role: String(formData.get("role") ?? "") };
  const parsed = roleSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/users/${userId}/role`, {
    method: "PATCH",
    token: session.token,
    body: { role: parsed.data.role },
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/admin/users");
  return { success: `Role set to ${parsed.data.role}.` };
}

export async function deactivateUserAction(userId: string): Promise<void> {
  const session = await requireAdmin("/admin/users");

  if (userId === session.user.id) {
    redirect("/admin/users?error=You+cannot+deactivate+your+own+account.");
  }

  const result = await api(`/users/${userId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath("/admin/users");
  redirect(
    result.ok
      ? "/admin/users?deactivated=1"
      : `/admin/users?error=${encodeURIComponent(result.message)}`,
  );
}

export async function verifyOrganizationAction(orgId: string): Promise<void> {
  const session = await requireAdmin("/admin/organizations");

  const result = await api(`/organizations/${orgId}/verify`, {
    method: "PATCH",
    token: session.token,
  });

  revalidatePath("/admin/organizations");
  revalidatePath("/organizations");
  redirect(
    result.ok
      ? "/admin/organizations?verified=1"
      : `/admin/organizations?error=${encodeURIComponent(result.message)}`,
  );
}
