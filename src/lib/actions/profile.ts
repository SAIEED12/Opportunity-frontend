"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import {
  accountSchema,
  educationSchema,
  experienceSchema,
  fieldErrorsOf,
  portfolioSchema,
  profileSchema,
} from "@/lib/validation";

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

function listTechnologies(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function saveExperienceAction(
  experienceId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void _prev;
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const values = {
    jobTitle: String(formData.get("jobTitle") ?? ""),
    organization: String(formData.get("organization") ?? ""),
    employmentType: String(formData.get("employmentType") ?? ""),
    location: String(formData.get("location") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    isCurrent: formData.get("isCurrent") === "1" ? "1" : "",
    description: String(formData.get("description") ?? ""),
  };
  const isCurrent = values.isCurrent === "1";
  const parsed = experienceSchema.safeParse({
    ...values,
    isCurrent,
    endDate: isCurrent ? "" : values.endDate,
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }
  const data = parsed.data;

  const body = {
    organization: data.organization,
    jobTitle: data.jobTitle,
    startDate: data.startDate,
    isCurrent: data.isCurrent,
    ...(experienceId
      ? {
          employmentType: data.employmentType || null,
          location: data.location || null,
          endDate: data.isCurrent ? null : data.endDate || null,
          description: data.description || null,
        }
      : {
          ...(data.employmentType ? { employmentType: data.employmentType } : {}),
          ...(data.location ? { location: data.location } : {}),
          ...(!data.isCurrent && data.endDate ? { endDate: data.endDate } : {}),
          ...(data.description ? { description: data.description } : {}),
        }),
  };

  const result = await api(
    experienceId
      ? `/profiles/me/experiences/${experienceId}`
      : "/profiles/me/experiences",
    {
      method: experienceId ? "PATCH" : "POST",
      token: session.token,
      body,
    },
  );

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/profile");
  return {
    success: experienceId ? "Experience updated." : "Experience added.",
    values,
  };
}

export async function deleteExperienceAction(experienceId: string): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const result = await api(`/profiles/me/experiences/${experienceId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath("/profile");
  redirect(
    result.ok
      ? "/profile?deleted=experience"
      : `/profile?itemError=${encodeURIComponent(result.message)}`,
  );
}

export async function saveEducationAction(
  educationId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void _prev;
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const values = {
    institution: String(formData.get("institution") ?? ""),
    degree: String(formData.get("degree") ?? ""),
    fieldOfStudy: String(formData.get("fieldOfStudy") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    grade: String(formData.get("grade") ?? ""),
    description: String(formData.get("description") ?? ""),
  };
  const parsed = educationSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }
  const data = parsed.data;

  const body = {
    institution: data.institution,
    degree: data.degree,
    ...(educationId
      ? {
          fieldOfStudy: data.fieldOfStudy || null,
          startDate: data.startDate || null,
          endDate: data.endDate || null,
          grade: data.grade || null,
          description: data.description || null,
        }
      : {
          ...(data.fieldOfStudy ? { fieldOfStudy: data.fieldOfStudy } : {}),
          ...(data.startDate ? { startDate: data.startDate } : {}),
          ...(data.endDate ? { endDate: data.endDate } : {}),
          ...(data.grade ? { grade: data.grade } : {}),
          ...(data.description ? { description: data.description } : {}),
        }),
  };

  const result = await api(
    educationId
      ? `/profiles/me/educations/${educationId}`
      : "/profiles/me/educations",
    {
      method: educationId ? "PATCH" : "POST",
      token: session.token,
      body,
    },
  );

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/profile");
  return {
    success: educationId ? "Education updated." : "Education added.",
    values,
  };
}

export async function deleteEducationAction(educationId: string): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const result = await api(`/profiles/me/educations/${educationId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath("/profile");
  redirect(
    result.ok
      ? "/profile?deleted=education"
      : `/profile?itemError=${encodeURIComponent(result.message)}`,
  );
}

export async function savePortfolioItemAction(
  portfolioItemId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void _prev;
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const values = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    projectUrl: String(formData.get("projectUrl") ?? ""),
    repositoryUrl: String(formData.get("repositoryUrl") ?? ""),
    technologies: String(formData.get("technologies") ?? ""),
  };
  const parsed = portfolioSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }
  const data = parsed.data;
  const technologies = listTechnologies(data.technologies);

  const body = {
    title: data.title,
    technologies,
    ...(portfolioItemId
      ? {
          description: data.description || null,
          projectUrl: data.projectUrl || null,
          repositoryUrl: data.repositoryUrl || null,
        }
      : {
          ...(data.description ? { description: data.description } : {}),
          ...(data.projectUrl ? { projectUrl: data.projectUrl } : {}),
          ...(data.repositoryUrl ? { repositoryUrl: data.repositoryUrl } : {}),
        }),
  };

  const result = await api(
    portfolioItemId
      ? `/profiles/me/portfolio/${portfolioItemId}`
      : "/profiles/me/portfolio",
    {
      method: portfolioItemId ? "PATCH" : "POST",
      token: session.token,
      body,
    },
  );

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath("/profile");
  return {
    success: portfolioItemId ? "Portfolio item updated." : "Portfolio item added.",
    values,
  };
}

export async function deletePortfolioItemAction(
  portfolioItemId: string,
): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const result = await api(`/profiles/me/portfolio/${portfolioItemId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath("/profile");
  redirect(
    result.ok
      ? "/profile?deleted=portfolio"
      : `/profile?itemError=${encodeURIComponent(result.message)}`,
  );
}
