import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, Mail, MapPin } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize, initials } from "@/lib/format";
import { getSession, primaryRole } from "@/lib/session";
import type {
  Education,
  Experience,
  PortfolioItem,
  ProfessionalProfile,
  PublicUser,
} from "@/lib/types";
import { AccountForm } from "@/components/profile/account-form";
import { EducationSection } from "@/components/profile/education-section";
import { ExperienceSection } from "@/components/profile/experience-section";
import { PortfolioSection } from "@/components/profile/portfolio-section";
import { ProfileForm } from "@/components/profile/profile-form";
import { Alert } from "@/components/ui/alert";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = { title: "Profile" };

interface MeResponse {
  user?: { id: string; email: string; roles: string[] };
}

interface UserResponse {
  user?: PublicUser;
}

const DELETED_LABELS: Record<string, string> = {
  experience: "Experience deleted.",
  education: "Education deleted.",
  portfolio: "Portfolio item deleted.",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; itemError?: string }>;
}) {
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

  const [experienceResult, educationResult, portfolioResult] = hasProfile
    ? await Promise.all([
        api<Experience[]>("/profiles/me/experiences", { token: session.token }),
        api<Education[]>("/profiles/me/educations", { token: session.token }),
        api<PortfolioItem[]>("/profiles/me/portfolio", { token: session.token }),
      ])
    : [null, null, null];

  const experiences = experienceResult?.ok ? (experienceResult.data ?? []) : [];
  const educations = educationResult?.ok ? (educationResult.data ?? []) : [];
  const portfolioItems = portfolioResult?.ok ? (portfolioResult.data ?? []) : [];
  const sectionsError =
    hasProfile &&
    [experienceResult, educationResult, portfolioResult].some(
      (result) => result !== null && !result.ok,
    );

  const params = await searchParams;
  const deletedLabel = params.deleted ? DELETED_LABELS[params.deleted] : undefined;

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
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/profiles/${session.user.id}`}
            className="inline-flex h-11 items-center rounded-md border border-border bg-card px-4 text-sm font-medium text-ink transition-colors hover:bg-muted"
          >
            View public profile
          </Link>
          <StatusBadge status={role} label={humanize(role)} />
        </div>
      </header>

      {deletedLabel && (
        <Alert tone="success" className="mt-4">
          {deletedLabel}
        </Alert>
      )}
      {params.itemError && (
        <Alert tone="error" className="mt-4">
          {params.itemError}
        </Alert>
      )}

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
            <p className="eyebrow text-muted-foreground">Outside this build</p>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground/70">
              Skills have no API in the current backend yet, so they are not shown here.
              Everything else on this page is stored by the API.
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

          {sectionsError && (
            <Alert tone="warning">
              Some profile sections could not be loaded. Refresh to try again.
            </Alert>
          )}

          {hasProfile ? (
            <>
              <ExperienceSection items={experiences} />
              <EducationSection items={educations} />
              <PortfolioSection items={portfolioItems} />
            </>
          ) : (
            <section className="rounded-lg border border-dashed border-border bg-card/60 p-5 text-sm text-muted-foreground">
              Experience, education and portfolio sections unlock as soon as your
              professional profile is created.
            </section>
          )}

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
