import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { api } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Engagement, Proposal } from "@/lib/types";
import { param, type RawSearchParams } from "@/lib/search-params";
import { ProposalCard } from "@/components/seeker/proposal-card";
import { FilterTabs } from "@/components/seeker/filter-tabs";
import { Alert } from "@/components/ui/alert";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const metadata: Metadata = { title: "My proposals" };

const STATUSES = ["SUBMITTED", "ACCEPTED", "DECLINED", "WITHDRAWN"] as const;

export default async function ProposalsPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/proposals");

  const sp = await searchParams;
  const status = param(sp.status);
  const submitted = param(sp.submitted) === "1";
  const withdrawn = param(sp.withdrawn) === "1";

  const [result, engagementsResult] = await Promise.all([
    api<Proposal[]>("/proposals/me", { token: session.token }),
    api<Engagement[]>("/engagements", { token: session.token }),
  ]);
  const proposals = result.data ?? [];
  const engagements = engagementsResult.data ?? [];
  const engagementFor = (proposalId: string) =>
    engagements.find((engagement) => engagement.proposalId === proposalId);
  const counts = new Map<string, number>();
  for (const proposal of proposals) {
    counts.set(proposal.status, (counts.get(proposal.status) ?? 0) + 1);
  }
  const visible = status ? proposals.filter((p) => p.status === status) : proposals;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Freelance</p>
          <h1 className="mt-1 text-4xl text-ink">My proposals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${proposals.length} ${proposals.length === 1 ? "proposal" : "proposals"} sent`
              : "Proposals could not be loaded."}
          </p>
        </div>
        <Link
          href="/projects"
          className="text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Find more briefs →
        </Link>
      </header>

      <div className="mt-4 space-y-3">
        {submitted && (
          <Alert tone="success">Proposal sent. The client can now review your bid.</Alert>
        )}
        {withdrawn && <Alert tone="info">Proposal withdrawn.</Alert>}
      </div>

      <FilterTabs
        basePath="/proposals"
        paramName="status"
        current={status}
        options={[
          { value: undefined, label: "All" },
          ...STATUSES.map((value) => ({
            value,
            label: `${value.charAt(0)}${value.slice(1).toLowerCase()} (${counts.get(value) ?? 0})`,
          })),
        ]}
      />

      <div className="mt-5">
        {!result.ok ? (
          <ErrorState
            title="Proposals could not be loaded"
            description={result.message}
            action={
              <Link href="/proposals" className="text-sm font-medium text-ink underline">
                Try again
              </Link>
            }
          />
        ) : visible.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                engagementId={engagementFor(proposal.id)?.id ?? null}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={status ? `No ${status.toLowerCase()} proposals` : "No proposals yet"}
            description={
              status
                ? "Try another status filter, or clear it to see everything."
                : "When you bid on a project brief it appears here with the client's decision."
            }
            action={
              status ? (
                <Link href="/proposals" className="text-sm font-medium text-ink underline">
                  Clear filter
                </Link>
              ) : (
                <Link href="/projects" className="text-sm font-medium text-ink underline">
                  Browse project briefs
                </Link>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
