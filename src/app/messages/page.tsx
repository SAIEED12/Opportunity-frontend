import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, MessagesSquare } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { Conversation } from "@/lib/types";
import { pageParam, type RawSearchParams } from "@/lib/search-params";
import { AutoRefresh } from "@/components/messages/auto-refresh";
import { ContextChip } from "@/components/messages/context-chip";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Messages" };

const PAGE_SIZE = 8;

function counterpartNames(conversation: Conversation, userId: string) {
  const names = conversation.participants
    .filter((participant) => participant.userId !== userId)
    .map((participant) => participant.user?.fullName)
    .filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join(", ") : "Private conversation";
}

function isUnread(conversation: Conversation, userId: string) {
  if (!conversation.lastMessageAt) return false;
  const mine = conversation.participants.find(
    (participant) => participant.userId === userId,
  );
  if (!mine?.lastReadAt) return true;
  return (
    new Date(conversation.lastMessageAt).getTime() >
    new Date(mine.lastReadAt).getTime()
  );
}

function activity(conversation: Conversation) {
  const stamp = conversation.lastMessageAt ?? conversation.createdAt;
  const minutes = Math.round((Date.now() - new Date(stamp).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(stamp);
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/messages");

  const sp = await searchParams;
  const page = pageParam(sp.page);
  const role = primaryRole(session.user.roles);

  const result = await api<Conversation[]>(
    `/conversations?page=${page}&limit=${PAGE_SIZE}`,
    { token: session.token },
  );
  const conversations = result.data ?? [];
  const total = Number(result.meta?.total ?? conversations.length);
  const totalPages = Number(result.meta?.totalPages ?? 1);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="border-b border-border pb-5">
        <p className="eyebrow text-muted-foreground">Inbox</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-4xl text-ink">Messages</h1>
          <div className="flex items-center gap-3">
            <AutoRefresh />
            {result.ok && (
              <p className="text-sm text-muted-foreground">
                {total === 0
                  ? "Nothing yet"
                  : `${total} ${total === 1 ? "conversation" : "conversations"}`}
              </p>
            )}
          </div>
        </div>
        <p className="measure mt-1 text-sm text-muted-foreground">
          Every thread stays attached to the application, proposal, or engagement
          it started from. Replies appear here; the page refreshes itself while
          you have it open.
        </p>
      </header>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState
            title="Conversations could not be loaded"
            description={result.message}
            action={
              <Link href="/messages" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : conversations.length > 0 ? (
          <>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card shadow-soft">
              {conversations.map((conversation) => {
                const unread = isUnread(conversation, session.user.id);
                return (
                  <li key={conversation.id}>
                    <Link
                      href={`/messages/${conversation.id}`}
                      className="flex items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none sm:px-5"
                    >
                      <span
                        aria-hidden
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-mono text-xs text-secondary-foreground uppercase"
                      >
                        {counterpartNames(conversation, session.user.id)
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-medium text-ink">
                            {counterpartNames(conversation, session.user.id)}
                          </span>
                          {unread && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-marigold/20 px-1.5 py-0.5 font-mono text-[10px] text-ink uppercase">
                              New
                            </span>
                          )}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <ContextChip type={conversation.contextType} />
                          <span>
                            {conversation.lastMessageAt
                              ? `Active ${activity(conversation)}`
                              : `Opened ${formatDate(conversation.createdAt)}`}
                          </span>
                        </span>
                      </span>

                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              basePath="/messages"
              className="mt-5"
            />
          </>
        ) : (
          <EmptyState
            title="No conversations yet"
            description="Threads open from an application, a proposal, or an engagement — look for the Message button on those pages."
            action={
              role === "EMPLOYER" ? (
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link href="/employer/projects" className="text-sm font-medium text-ink underline">
                    My projects
                  </Link>
                  <Link href="/engagements" className="text-sm font-medium text-ink underline">
                    My engagements
                  </Link>
                </div>
              ) : role === "JOB_SEEKER" ? (
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link href="/applications" className="text-sm font-medium text-ink underline">
                    My applications
                  </Link>
                  <Link href="/proposals" className="text-sm font-medium text-ink underline">
                    My proposals
                  </Link>
                  <Link href="/engagements" className="text-sm font-medium text-ink underline">
                    My engagements
                  </Link>
                </div>
              ) : (
                <Link href="/engagements" className="text-sm font-medium text-ink underline">
                  My engagements
                </Link>
              )
            }
          />
        )}
      </div>

      <p className="mt-6 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <MessagesSquare className="size-3.5" aria-hidden />
        Sending a message notifies the other participant.
      </p>
    </div>
  );
}
