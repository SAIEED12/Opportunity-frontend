"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { firstFieldErrors, type FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import { fieldErrorsOf, jobSchema } from "@/lib/validation";
import type { Job } from "@/lib/types";

function readJobForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    jobType: String(formData.get("jobType") ?? "FULL_TIME"),
    location: String(formData.get("location") ?? ""),
    deadline: String(formData.get("deadline") ?? ""),
  };
}

function jobPayload(input: {
  title: string;
  description: string;
  jobType: string;
  location: string;
  deadline?: string;
}) {
  return {
    title: input.title,
    description: input.description,
    jobType: input.jobType,
    location: input.location,
    ...(input.deadline ? { deadline: new Date(input.deadline).toISOString() } : {}),
  };
}

export async function createJobAction(
  organizationId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/jobs/new");

  const publish = formData.get("publish") === "1";
  const values = readJobForm(formData);
  const parsed = jobSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api<Job>("/jobs", {
    method: "POST",
    token: session.token,
    // Draft first: nothing leaks to the public board unless publishing succeeds.
    body: { organizationId, status: "DRAFT", ...jobPayload(parsed.data) },
  });

  if (!result.ok || !result.data?.id) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  const jobId = result.data.id;
  if (publish) {
    const published = await api(`/jobs/${jobId}/publish`, {
      method: "PATCH",
      token: session.token,
    });
    if (!published.ok) {
      redirect(
        `/employer/jobs/${jobId}?error=${encodeURIComponent(
          `Draft saved, but publishing failed: ${published.message}`,
        )}`,
      );
    }
  }

  revalidatePath("/employer/jobs");
  revalidatePath("/jobs");
  redirect(publish ? "/employer/jobs?published=1" : "/employer/jobs?created=1");
}

export async function updateJobAction(
  jobId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/jobs/${jobId}`);

  const values = readJobForm(formData);
  const parsed = jobSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const result = await api(`/jobs/${jobId}`, {
    method: "PATCH",
    token: session.token,
    body: jobPayload(parsed.data),
  });

  if (!result.ok) {
    return {
      error: result.message,
      fieldErrors: firstFieldErrors(result.fieldErrors),
      values,
    };
  }

  revalidatePath(`/employer/jobs/${jobId}`);
  revalidatePath("/jobs");
  return { success: "Job updated.", values };
}

export async function publishJobAction(jobId: string, _formData: FormData): Promise<void> {
  void _formData;
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/jobs/${jobId}`);

  const result = await api(`/jobs/${jobId}/publish`, {
    method: "PATCH",
    token: session.token,
  });

  revalidatePath("/employer/jobs");
  revalidatePath(`/employer/jobs/${jobId}`);
  revalidatePath("/jobs");
  redirect(
    result.ok
      ? `/employer/jobs/${jobId}?published=1`
      : `/employer/jobs/${jobId}?error=${encodeURIComponent(result.message)}`,
  );
}

export async function closeJobAction(jobId: string, _formData: FormData): Promise<void> {
  void _formData;
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/jobs/${jobId}`);

  const result = await api(`/jobs/${jobId}/close`, {
    method: "PATCH",
    token: session.token,
  });

  revalidatePath("/employer/jobs");
  revalidatePath(`/employer/jobs/${jobId}`);
  revalidatePath("/jobs");
  redirect(
    result.ok
      ? `/employer/jobs/${jobId}?closed=1`
      : `/employer/jobs/${jobId}?error=${encodeURIComponent(result.message)}`,
  );
}

export async function deleteJobAction(jobId: string, _formData: FormData): Promise<void> {
  void _formData;
  const session = await getSession();
  if (!session) redirect(`/login?next=/employer/jobs/${jobId}`);

  const result = await api(`/jobs/${jobId}`, {
    method: "DELETE",
    token: session.token,
  });

  revalidatePath("/employer/jobs");
  if (!result.ok) {
    redirect(`/employer/jobs/${jobId}?error=${encodeURIComponent(result.message)}`);
  }
  redirect("/employer/jobs?deleted=1");
}

export async function updateApplicationStatusAction(
  applicationId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login?next=/employer/jobs");

  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!["REVIEWING", "ACCEPTED", "REJECTED"].includes(status)) {
    return { fieldErrors: { status: "Choose a valid status." } };
  }

  const result = await api(`/applications/${applicationId}/status`, {
    method: "PATCH",
    token: session.token,
    body: { status, ...(note ? { note } : {}) },
  });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath("/employer/jobs");
  return { success: "Applicant status updated." };
}
