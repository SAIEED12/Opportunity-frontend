import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Conversation, Message } from "@/lib/types";
import { AutoRefresh } from "@/components/messages/auto-refresh";
import { ContextChip } from "@/components/messages/context-chip";
import { MessageComposer } from "@/components/messages/message-composer";
import { MessageThread } from "@/components/messages/message-thread";
import { RefreshButton } from "@/components/messages/refresh-button";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Conversation" };

const PAGE_SIZE = 100;

function counterpartNames(conversation: Conversation | null, userId: string) {
  if (!conversation) return null;
  const names = conversation.participants
    .filter((participant) => participant.userId !== userId)
    .map((participant) => participant.user?.fullName)
    .filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join(", ") : null;
}

function contextHref(conversation: Conversation | null) {
  if (!conversation) return null;
  if (conversation.contextType === "APPLICATION") {
    return `/applications/${conversation.contextId}`;
  }
  if (conversation.contextType === "ENGAGEMENT") {
    return `/engagements/${conversation.contextId}`;
  }
  return null;
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/messages/${id}`);

  const [conversationsResult, firstPage] = await Promise.all([
    api<Conversation[]>("/conversations?limit=100", { token: session.token }),
    api<Message[]>(`/conversations/${id}/messages?page=1&limit=${PAGE_SIZE}`, {
      token: session.token,
    }),
  ]);

  if (firstPage.status === 404) notFound();
  if (firstPage.status === 403) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState
          title="This conversation is not yours"
          description="Only the two participants can read or send messages here."
          action={
            <Link href="/messages" className="text-sm font-medium text-ink underline">
              Back to messages
            </Link>
          }
        />
      </div>
    );
  }
  if (!firstPage.ok) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Messages could not be loaded"
          description={firstPage.message}
          action={
            <Link href="/messages" className="text-sm font-medium text-ink underline">
              Back to messages
            </Link>
          }
        />
      </div>
    );
  }

  // Messages arrive oldest first, so the newest live on the last page.
  let messages = firstPage.data ?? [];
  const totalPages = Number(firstPage.meta?.totalPages ?? 1);
  if (totalPages > 1) {
    const lastPage = await api<Message[]>(
      `/conversations/${id}/messages?page=${totalPages}&limit=${PAGE_SIZE}`,
      { token: session.token },
    );
    if (lastPage.ok) messages = lastPage.data ?? messages;
  }

  const conversation =
    conversationsResult.ok && conversationsResult.data
      ? (conversationsResult.data.find((item) => item.id === id) ?? null)
      : null;
  const names = counterpartNames(conversation, session.user.id);
  const href = contextHref(conversation);
  const total = Number(firstPage.meta?.total ?? messages.length);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link
          href="/messages"
          className="inline-flex items-center gap-1 hover:text-ink hover:underline"
        >
          <ArrowLeft className="size-3" aria-hidden />
          Messages
        </Link>
        <span aria-hidden className="mx-2">
          /
        </span>
        <span className="text-foreground/70">#{id.slice(0, 8)}</span>
      </nav>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight text-ink sm:text-4xl">
            {names ?? "Conversation"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            {conversation &&
              (href ? (
                <Link href={href} className="hover:underline">
                  <ContextChip type={conversation.contextType} />
                </Link>
              ) : (
                <ContextChip type={conversation.contextType} />
              ))}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              Started {formatDate(conversation?.createdAt ?? undefined)}
            </span>
            <span className="font-mono text-xs">
              {total} {total === 1 ? "message" : "messages"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <RefreshButton />
          <AutoRefresh />
        </div>
      </header>

      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card shadow-soft">
        {messages.length > 0 ? (
          <MessageThread messages={messages} currentUserId={session.user.id} />
        ) : (
          <div className="px-4 py-6">
            <EmptyState
              title="No messages yet"
              description="Say hello or share the next step — the other participant is notified straight away."
            />
          </div>
        )}

        <MessageComposer conversationId={id} />
      </div>

      {totalPages > 1 && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          Showing the {PAGE_SIZE} most recent messages of {total}. Earlier ones are
          still stored on the conversation.
        </p>
      )}
    </div>
  );
}
