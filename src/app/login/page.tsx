import type { Metadata } from "next";
import Image from "next/image";

import { LoginForm } from "@/components/auth/login-form";
import { Alert } from "@/components/ui/alert";
import { param, type RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const sp = await searchParams;
  const next = param(sp.next);
  const email = param(sp.email);
  const registered = param(sp.registered) === "1";

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.1fr] md:items-center md:py-20">
      <section className="relative hidden min-h-[520px] overflow-hidden rounded-xl border border-border bg-ink md:block">
        <Image
          src="/img/auth-login.jpg"
          alt="A bright open-plan office with people working at desks"
          fill
          loading="eager"
          sizes="(min-width: 768px) 40vw, 0px"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-ink via-ink/55 to-ink/5"
        />
        <div className="absolute inset-0 flex flex-col justify-start px-8 pt-10 pb-8">
          <p className="eyebrow flex items-center gap-2 text-primary-foreground/80">
            <span aria-hidden className="inline-block h-px w-8 bg-marigold" />
            Welcome back
          </p>
          <h1 className="mt-4 text-5xl leading-[0.98] text-primary-foreground">
            Pick up where
            <br />
            you left off.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
            Log in to apply for jobs, send proposals, track applications and manage your
            engagements.
          </p>
        </div>
      </section>

      <div className="w-full justify-self-center md:justify-self-end">
        <div className="relative mb-6 h-40 overflow-hidden rounded-lg border border-border md:hidden">
          <Image
            src="/img/auth-login.jpg"
            alt="A bright open-plan office with people working at desks"
            fill
            loading="eager"
            sizes="(min-width: 768px) 0px, calc(100vw - 3rem)"
            className="object-cover"
          />
        </div>
        <section className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
          <p className="eyebrow text-muted-foreground md:hidden">Welcome back</p>
          <h1 className="mt-1 text-3xl text-ink">Log in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Use the email and password you registered with.
          </p>
          {registered && (
            <Alert tone="success" className="mt-4">
              Account created. Log in with your new credentials.
            </Alert>
          )}
          <div className="mt-5">
            <LoginForm next={next} defaultEmail={email} />
          </div>
        </section>
      </div>
    </div>
  );
}
