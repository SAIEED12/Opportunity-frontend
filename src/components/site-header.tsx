import { getSession, primaryRole } from "@/lib/session";
import { humanize } from "@/lib/format";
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
    />
  );
}
