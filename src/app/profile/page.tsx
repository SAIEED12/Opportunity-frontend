import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, Mail, MapPin } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize, initials } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type { ProfessionalProfile, PublicUser } from "@/lib/types";
import { AccountForm } from "@/components/profile/account-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Profile" };

interface MeResponse {
  user?: { id: string; email: string; roles: string[] };
}

interface UserResponse {
  user?: PublicUser;
}

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");

  const [me, userResult, profileResult] = await Promise.all([
    api<MeResponse>("/auth/me", { token: session.token }),
    api<UserResponse>(`/users/${session.user.id}`, { token: session.token }),
    api<ProfessionalProfile>("/profiles/me", { token: session.token }),
  ]);

  const user = userResult.data?.user;
  const fullName = user?.fullName ?? session.user.email.split("@")[0];
  const email = user?.email ?? me.data?.user?.email ?? session.user.email;
  const role = primaryRole(session.user.roles);

  // GET /profiles/me answers 404 until the user creates one.
  const hasProfile = profileResult.ok && profileResult.data !== null;
  const profile = profileResult.data;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Your account</p>
          <h1 className="mt-1 text-4xl text-ink">Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This is what employers see when you apply or send a proposal.
          </p>
        </div>
        <StatusBadge status={role} label={humanize(role)} />
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card overflow-hidden p-5">
            <div className="flex items-center gap-4">
              <span
                aria-hidden
                className="grid size-16 shrink-0 place-items-center rounded-full border border-ink/20 bg-accent font-display text-2xl text-accent-foreground"
              >
                {initials(fullName)}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-2xl leading-tight text-ink">{fullName}</h2>
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {profile?.headline ?? "No headline yet"}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                <dt className="sr-only">Email</dt>
                <Mail className="size-3.5 text-muted-foreground" aria-hidden />
                <dd className="truncate font-mono text-xs">{email}</dd>
              </div>
              <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                <dt className="sr-only">Location</dt>
                <MapPin className="size-3.5 text-muted-foreground" aria-hidden />
                <dd className="text-muted-foreground">{profile?.location ?? "Location not set"}</dd>
              </div>
              <div className="flex items-center gap-2 border-t border-dashed border-border pt-2">
                <dt className="sr-only">Member since</dt>
                <BadgeCheck className="size-3.5 text-muted-foreground" aria-hidden />
                <dd className="text-muted-foreground">
                  Member since {formatDate(user?.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-dashed border-ink/20 bg-card/70 p-4">
            <p className="eyebrow text-muted-foreground">Not in this build</p>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground/70">
              Skills, work experience, education and portfolio pieces have no API in the
              current backend, so they are not shown here. Headline, bio, location and
              resume link are the fields the API stores.
            </p>
            <Link
              href="/dashboard"
              className="mt-2 inline-block text-xs font-medium text-ink underline-offset-4 hover:underline"
            >
              Back to dashboard →
            </Link>
          </section>
        </aside>

        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl text-ink">Professional profile</h2>
              <span className="eyebrow text-muted-foreground">
                {hasProfile ? "Stored" : "Not created"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasProfile
                ? "Update the details attached to your applications."
                : "Create your professional profile to stand out to employers."}
            </p>
            <div className="mt-4">
              <ProfileForm
                mode={hasProfile ? "update" : "create"}
                defaults={{
                  headline: profile?.headline ?? "",
                  bio: profile?.bio ?? "",
                  location: profile?.location ?? "",
                  resumeUrl: profile?.resumeUrl ?? "",
                }}
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">Account details</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your name and sign-in email.
            </p>
            <div className="mt-4">
              <AccountForm defaultFullName={fullName} defaultEmail={email} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
