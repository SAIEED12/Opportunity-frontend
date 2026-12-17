import { getSession, primaryRole } from "@/lib/session";
import { formatRelativeTime, humanize } from "@/lib/format";
import { api } from "@/lib/api";
import type { AppNotification, AppNotificationPreview } from "@/lib/types";
import { SiteNav, type NavItem } from "@/components/site-nav";

const PRIMARY: NavItem[] = [
  { href: "/jobs", label: "Jobs" },
  { href: "/projects", label: "Projects" },
  { href: "/organizations", label: "Organizations" },
];

export async function SiteHeader() {
  const session = await getSession();
  const role = session ? primaryRole(session.user.roles) : null;
  const work: NavItem[] =
    session && role
      ? [
          ...(role === "JOB_SEEKER"
            ? [
                { href: "/applications", label: "Applications" },
                { href: "/proposals", label: "Proposals" },
                { href: "/saved", label: "Saved" },
              ]
            : []),
          ...(role === "EMPLOYER"
            ? [
                { href: "/employer/jobs", label: "My jobs" },
                { href: "/employer/projects", label: "My projects" },
                { href: "/organization", label: "Organization" },
              ]
            : []),
          ...(role === "ADMIN"
            ? [
                { href: "/admin/users", label: "Users" },
                { href: "/admin/organizations", label: "Organizations" },
              ]
            : []),
          { href: "/engagements", label: "Engagements" },
          { href: "/messages", label: "Messages" },
        ]
      : [];

  const result = session
    ? await api<AppNotification[]>("/notifications?limit=4", { token: session.token })
    : null;
  const notifications: AppNotificationPreview[] = result?.ok
    ? (result.data ?? []).map((notification) => ({
        ...notification,
        timeLabel: formatRelativeTime(notification.createdAt),
      }))
    : [];
  const unreadCount = Number(result?.meta?.unreadCount ?? 0);

  return (
    <SiteNav
      user={
        session
          ? { email: session.user.email, name: session.user.fullName }
          : null
      }
      roleLabel={role ? humanize(role) : null}
      primary={PRIMARY}
      work={work}
      notifications={notifications}
      unreadCount={unreadCount}
    />
  );
}
