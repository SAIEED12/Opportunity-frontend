import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.25fr] md:items-start md:py-20">
      <section className="hidden md:block">
        <p className="eyebrow flex items-center gap-2 text-ink/70">
          <span aria-hidden className="inline-block h-px w-8 bg-marigold" />
          Join Opportunity
        </p>
        <h1 className="mt-4 text-5xl leading-[0.98] text-ink">
          One account,
          <br />
          both sides of work.
        </h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/70">
          Job seekers apply and bid. Employers post jobs, publish project briefs and review
          every applicant in one place.
        </p>
        <ul className="mt-8 max-w-sm space-y-3 text-sm">
          {[
            "Browse jobs and freelance briefs without an account.",
            "Keep a status history for every application and proposal.",
            "Verified organization badges for employers you can trust.",
          ].map((item) => (
            <li key={item} className="flex gap-2.5">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-marigold" />
              <span className="leading-relaxed text-foreground/75">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="w-full justify-self-center rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8 md:justify-self-end">
        <p className="eyebrow text-muted-foreground md:hidden">Join Opportunity</p>
        <h1 className="mt-1 text-3xl text-ink">Create an account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          It takes a minute. You can switch roles later from your dashboard.
        </p>
        <div className="mt-5">
          <RegisterForm />
        </div>
      </section>
    </div>
  );
}
