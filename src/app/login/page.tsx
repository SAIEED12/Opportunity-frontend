import type { Metadata } from "next";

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
      <section className="hidden md:block">
        <p className="eyebrow flex items-center gap-2 text-ink/70">
          <span aria-hidden className="inline-block h-px w-8 bg-marigold" />
          Welcome back
        </p>
        <h1 className="mt-4 text-5xl leading-[0.98] text-ink">
          Pick up where
          <br />
          you left off.
        </h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/70">
          Log in to apply for jobs, send proposals, track applications and manage your
          engagements.
        </p>
        <div className="mt-8 max-w-sm rounded-md border border-dashed border-ink/25 bg-card/70 p-4">
          <p className="eyebrow text-muted-foreground">Accounts</p>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground/70">
            Use an account registered on this API, or create one from the register page.
            The backend seeder can populate demo users if you want sample data.
          </p>
        </div>
      </section>

      <section className="w-full justify-self-center rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8 md:justify-self-end">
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
  );
}
