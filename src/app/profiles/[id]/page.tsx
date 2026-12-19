import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ExternalLink,
  MapPin,
} from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, formatDateRange, initials } from "@/lib/format";
import type { PublicProfile } from "@/lib/types";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await api<PublicProfile>(`/profiles/public/${id}`, {
    revalidate: 60,
  });
  return {
    title: result.ok && result.data ? result.data.user.fullName : "Profile",
  };
}

/** Only http(s) links are rendered, so an API value cannot become a script URL. */
function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3 border-t border-dashed border-border pt-3 first:border-t-0 first:pt-0">
      <span className="mt-0.5 text-muted-foreground" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="eyebrow text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-foreground/80">
          {children}
        </dd>
      </div>
    </div>
  );
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await api<PublicProfile>(`/profiles/public/${id}`, {
    revalidate: 60,
  });

  if (result.status === 404) notFound();

  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Profile could not be loaded"
          description={
            result.status === 400
              ? "This profile link is not valid."
              : result.message
          }
          action={
            <Link
              href="/jobs"
              className="text-sm font-medium text-ink underline"
            >
              Browse open roles
            </Link>
          }
        />
      </div>
    );
  }

  const { user, profile } = result.data;
  const hasSections =
    profile !== null &&
    (profile.experiences.length > 0 ||
      profile.educations.length > 0 ||
      profile.portfolioItems.length > 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav className="eyebrow text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink hover:underline">
          Home
        </Link>
        <span aria-hidden className="mx-2">
          /
        </span>
        <span className="text-foreground/70">{user.fullName}</span>
      </nav>

      <header className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
        <div className="grid-paper px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span
              aria-hidden
              className="grid size-16 shrink-0 place-items-center rounded-full border border-ink/15 bg-accent font-display text-2xl text-accent-foreground sm:size-20 sm:text-3xl"
            >
              {initials(user.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="eyebrow text-muted-foreground">
                {profile ? "Professional profile" : "Member"}
              </p>
              <h1 className="mt-2 break-words text-4xl leading-tight text-ink">
                {user.fullName}
              </h1>
              {profile ? (
                <p className="mt-2 break-words text-base text-foreground/80">
                  {profile.headline?.trim() || "No headline added yet."}
                </p>
              ) : (
                <p className="mt-2 text-base text-muted-foreground">
                  No professional profile yet.
                </p>
              )}
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4" aria-hidden />
                    {profile.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden />
                  Member since {formatDate(user.createdAt)}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
          {!profile ? (
            <EmptyState
              title="No professional profile yet"
              description={`${user.fullName} has not added a professional profile. Check back later or browse open roles in the meantime.`}
            />
          ) : (
            <>
              <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <h2 className="text-xl text-ink">About</h2>
                <p className="measure mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
                  {profile.bio?.trim() || "No bio added yet."}
                </p>
              </section>

              {profile.experiences.length > 0 && (
                <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-xl text-ink">Experience</h2>
                    <span className="eyebrow font-mono text-muted-foreground">
                      {profile.experiences.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {profile.experiences.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-md border border-border bg-background p-4"
                      >
                        <h3 className="break-words font-medium text-ink">
                          {item.jobTitle}
                        </h3>
                        <p className="break-words text-sm text-ink/80">
                          {item.organization}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {[item.employmentType, item.location]
                            .filter(Boolean)
                            .join(" · ") || "No type or location listed"}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {formatDateRange(
                            item.startDate,
                            item.endDate,
                            item.isCurrent,
                          )}
                        </p>
                        {item.description && (
                          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                            {item.description}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {profile.educations.length > 0 && (
                <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-xl text-ink">Education</h2>
                    <span className="eyebrow font-mono text-muted-foreground">
                      {profile.educations.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {profile.educations.map((item) => {
                      const range = formatDateRange(
                        item.startDate,
                        item.endDate,
                      );
                      const details = [
                        item.grade ? `Grade ${item.grade}` : "",
                        range,
                      ].filter(Boolean);

                      return (
                        <article
                          key={item.id}
                          className="rounded-md border border-border bg-background p-4"
                        >
                          <h3 className="break-words font-medium text-ink">
                            {item.degree}
                          </h3>
                          <p className="break-words text-sm text-ink/80">
                            {item.institution}
                            {item.fieldOfStudy ? ` · ${item.fieldOfStudy}` : ""}
                          </p>
                          {details.length > 0 && (
                            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                              {details.join(" · ")}
                            </p>
                          )}
                          {item.description && (
                            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                              {item.description}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {profile.portfolioItems.length > 0 && (
                <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-xl text-ink">Portfolio</h2>
                    <span className="eyebrow font-mono text-muted-foreground">
                      {profile.portfolioItems.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {profile.portfolioItems.map((item) => {
                      const projectUrl = safeHttpUrl(item.projectUrl);
                      const repositoryUrl = safeHttpUrl(item.repositoryUrl);

                      return (
                        <article
                          key={item.id}
                          className="rounded-md border border-border bg-background p-4"
                        >
                          <h3 className="break-words font-medium text-ink">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                              {item.description}
                            </p>
                          )}
                          {(projectUrl || repositoryUrl) && (
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                              {projectUrl && (
                                <a
                                  href={projectUrl}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
                                >
                                  Project link
                                  <ExternalLink
                                    className="size-3"
                                    aria-hidden
                                  />
                                </a>
                              )}
                              {repositoryUrl && (
                                <a
                                  href={repositoryUrl}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
                                >
                                  Repository
                                  <ExternalLink
                                    className="size-3"
                                    aria-hidden
                                  />
                                </a>
                              )}
                            </div>
                          )}
                          {item.technologies.length > 0 && (
                            <ul className="mt-3 flex flex-wrap gap-1.5">
                              {item.technologies.map((tech, index) => (
                                <li
                                  key={`${tech}-${index}`}
                                  className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground/80"
                                >
                                  {tech}
                                </li>
                              ))}
                            </ul>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {!hasSections && (
                <section className="rounded-lg border border-dashed border-border bg-card/60 p-5 text-sm text-muted-foreground">
                  No experience, education or portfolio entries added yet.
                </section>
              )}
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <h2 className="text-xl text-ink">At a glance</h2>
            <dl className="mt-4 space-y-3">
              <Fact
                icon={<BriefcaseBusiness className="size-4" />}
                label="Headline"
              >
                {profile?.headline?.trim() || "Not listed"}
              </Fact>
              <Fact icon={<MapPin className="size-4" />} label="Location">
                {profile?.location?.trim() || "Not listed"}
              </Fact>
              <Fact
                icon={<CalendarDays className="size-4" />}
                label="Profile updated"
              >
                {profile ? formatDate(profile.updatedAt) : "No profile yet"}
              </Fact>
            </dl>
            <Link
              href="/jobs"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse open roles
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
