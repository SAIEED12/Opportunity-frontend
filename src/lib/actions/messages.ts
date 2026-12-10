"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { getSession } from "@/lib/session";
import type { Conversation, ConversationContextType } from "@/lib/types";

const CONTEXT_LABEL: Record<ConversationContextType, string> = {
  APPLICATION: "application",
  PROPOSAL: "proposal",
  ENGAGEMENT: "engagement",
};

function contentError(content: string): string | undefined {
  if (!content) return "Write a message before sending.";
  if (content.length > 5000) return "Messages are limited to 5000 characters.";
  return undefined;
}

/** Opens (or reuses) the single conversation attached to a context, then opens it. */
export async function openConversationAction(
  contextType: ConversationContextType,
  contextId: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  void _prev;
  void _formData;

  const session = await getSession();
  if (!session) {
    redirect(`/login?next=/messages`);
  }

  const result = await api<Conversation>("/conversations", {
    method: "POST",
    token: session.token,
    body: { contextType, contextId },
  });

  if (!result.ok || !result.data?.id) {
    return {
      error:
        result.message ||
        `This ${CONTEXT_LABEL[contextType]} cannot be messaged yet.`,
    };
  }

  revalidatePath("/messages");
  redirect(`/messages/${result.data.id}`);
}

export async function sendMessageAction(
  conversationId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void _prev;

  const session = await getSession();
  if (!session) redirect(`/login?next=/messages/${conversationId}`);

  const content = String(formData.get("content") ?? "").trim();
  const error = contentError(content);
  if (error) return { error };

  const result = await api(`/conversations/${conversationId}/messages`, {
    method: "POST",
    token: session.token,
    body: { content },
  });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath("/messages");
  revalidatePath(`/messages/${conversationId}`);
  return { success: "Message sent." };
}
