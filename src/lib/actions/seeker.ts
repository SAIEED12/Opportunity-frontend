"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";

export async function withdrawApplicationAction(
  applicationId: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;
  const session = await getSession();
  if (!session) redirect(`/login?next=/applications/${applicationId}`);

  const result = await api(`/applications/${applicationId}`, {
    method: "DELETE",
    token: session.token,
  });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath("/applications");
  revalidatePath(`/applications/${applicationId}`);
  redirect("/applications?withdrawn=1");
}

export async function withdrawProposalAction(
  proposalId: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;
  const session = await getSession();
  if (!session) redirect("/login?next=/proposals");

  const result = await api(`/proposals/${proposalId}/withdraw`, {
    method: "PATCH",
    token: session.token,
  });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath("/proposals");
  redirect("/proposals?withdrawn=1");
}
