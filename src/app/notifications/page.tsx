import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { AppNotification } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { AutoRefresh } from "@/components/messages/auto-refresh";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { MarkAllRead } from "@/components/notifications/mark-all-read";
import { NotificationRow } from "@/components/notifications/notification-row";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Notifications" };

const PAGE_SIZE = 10;

function dayLabel(value: string): string {
  const date = new Date(value);
  const today = new Date();
  const startOf = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(today) - startOf(date)) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return formatDate(date);
}

function groupByDay(notifications: AppNotification[]) {
  const groups: { label: string; items: AppNotification[] }[] = [];
  for (const notification of notifications) {
    const label = dayLabel(notification.createdAt);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(notification);
    else groups.push({ label, items: [notification] });
  }
  return groups;
}

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/notifications");

  const sp = await searchParams;
  const page = pageParam(sp.page);
  const unreadOnly = param(sp.read) === "unread";
  const role = primaryRole(session.user.roles);

  const result = await api<AppNotification[]>(
    `/notifications?page=${page}&limit=${PAGE_SIZE}${unreadOnly ? "&isRead=false" : ""}`,
    { token: session.token },
  );

  const notifications = result.data ?? [];
  const total = Number(result.meta?.total ?? notifications.length);
  const totalPages = Number(result.meta?.totalPages ?? 1);
  const unreadCount = Number(result.meta?.unreadCount ?? 0);
  const groups = groupByDay(notifications);

  const emptyLinks =
    role === "EMPLOYER" ? (
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link href="/employer/jobs" className="text-sm font-medium text-ink underline">
          My jobs
        </Link>
        <Link href="/employer/projects" className="text-sm font-medium text-ink underline">
          My projects
        </Link>
        <Link href="/messages" className="text-sm font-medium text-ink underline">
          Messages
        </Link>
      </div>
    ) : (
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link href="/jobs" className="text-sm font-medium text-ink underline">
          Browse jobs
        </Link>
        <Link href="/applications" className="text-sm font-medium text-ink underline">
          My applications
        </Link>
        <Link href="/messages" className="text-sm font-medium text-ink underline">
          Messages
        </Link>
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="border-b border-border pb-5">
        <p className="eyebrow text-muted-foreground">Activity</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-4xl text-ink">Notifications</h1>
          <div className="flex items-center gap-3">
            {result.ok && <AutoRefresh />}
            {result.ok && (
              <p className="text-sm text-muted-foreground">
                {unreadCount === 0 ? (
                  total === 0 ? (
                    "Nothing yet"
                  ) : (
                    "All read"
                  )
                ) : (
                  <>
                    <span className="font-medium text-ink">{unreadCount}</span> unread
                  </>
                )}
              </p>
            )}
          </div>
        </div>
        <p className="measure mt-1 text-sm text-muted-foreground">
          New messages, application updates, and engagement activity land here. The
          page keeps itself current while you have it open.
        </p>
      </header>

      {result.ok && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            basePath="/notifications"
            paramName="read"
            current={unreadOnly ? "unread" : undefined}
            options={[
              { label: "All" },
              {
                value: "unread",
                label: unreadCount > 0 ? `Unread (${unreadCount})` : "Unread",
              },
            ]}
          />
          {unreadCount > 0 && <MarkAllRead />}
        </div>
      )}

      <div className="mt-4">
        {!result.ok ? (
          <ErrorState
            title="Notifications could not be loaded"
            description={result.message}
            action={
              <Link href="/notifications" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : notifications.length > 0 ? (
          <>
            <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
              {groups.map((group) => (
                <section key={group.label}>
                  <h2 className="eyebrow border-b border-border bg-muted/40 px-4 py-1.5 text-muted-foreground sm:px-5">
                    {group.label}
                  </h2>
                  <ul className="divide-y divide-border">
                    {group.items.map((notification) => (
                      <li key={notification.id}>
                        <NotificationRow
                          notification={notification}
                          timeLabel={formatRelativeTime(notification.createdAt)}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              basePath="/notifications"
              params={{ read: unreadOnly ? "unread" : undefined }}
              className="mt-5"
            />
          </>
        ) : unreadOnly ? (
          <EmptyState
            title="You're all caught up"
            description="Nothing unread right now. Everything else is waiting under All."
            action={
              <Link href="/notifications" className="text-sm font-medium text-ink underline">
                View all notifications
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="No notifications yet"
            description="When someone messages you, reviews an application, or moves an engagement forward, it shows up here."
            action={emptyLinks}
          />
        )}
      </div>

      <p className="mt-6 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Bell className="size-3.5" aria-hidden />
        Opening a notification marks it read.
      </p>
    </div>
  );
}
