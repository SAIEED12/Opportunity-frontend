"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import { fieldErrorsOf, projectSchema } from "@/lib/validation";
import type { Project } from "@/lib/types";

function readProjectForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    projectType: String(formData.get("projectType") ?? "FIXED_PRICE"),
    budgetMin: String(formData.get("budgetMin") ?? ""),
    budgetMax: String(formData.get("budgetMax") ?? ""),
    currency: String(formData.get("currency") ?? "BDT"),
    deadline: String(formData.get("deadline") ?? ""),
  };
}

function projectPayload(input: {
  title: string;
  description: string;
  projectType: string;
  budgetMin?: number | "";
  budgetMax?: number | "";
  currency?: string;
  deadline?: string;
}) {
  return {
    title: input.title,
    description: input.description,
    projectType: input.projectType,
    ...(typeof input.budgetMin === "number" ? { budgetMin: input.budgetMin } : {}),
    ...(typeof input.budgetMax === "number" ? { budgetMax: input.budgetMax } : {}),
    ...(input.currency ? { currency: input.currency.toUpperCase() } : {}),
    ...(input.deadline ? { deadline: input.deadline } : {}),
  };
}

export async function createProjectAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/projects");

  const values = readProjectForm(formData);
  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api<Project>("/projects", {
    method: "POST",
    token: session.token,
    body: projectPayload(parsed.data),
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/employer/projects");
  revalidatePath("/projects");
  redirect("/employer/projects?created=1");
}

export async function updateProjectAction(
  projectId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/projects/${projectId}`);

  const values = readProjectForm(formData);
  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/projects/${projectId}`, {
    method: "PATCH",
    token: session.token,
    body: projectPayload(parsed.data),
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath(`/employer/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: "Project updated.", values };
}

export async function closeProjectAction(
  projectId: string,
  _formData: FormData,
): Promise<void> {
  void _formData;
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/projects/${projectId}`);

  const result = await api(`/projects/${projectId}/close`, {
    method: "PATCH",
    token: session.token,
  });

  revalidatePath("/employer/projects");
  revalidatePath(`/employer/projects/${projectId}`);
  revalidatePath("/projects");
  redirect(
    result.ok
      ? `/employer/projects/${projectId}?closed=1`
      : `/employer/projects/${projectId}?error=${encodeURIComponent(result.message)}`,
  );
}
