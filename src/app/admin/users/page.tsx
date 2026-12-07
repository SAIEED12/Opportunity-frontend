import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck, UserRound } from "lucide-react";

import { api } from "@/lib/api";
import { formatDate, humanize } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { PublicUser } from "@/lib/types";
import { pageParam, param, type RawSearchParams } from "@/lib/search-params";
import { deactivateUserAction } from "@/lib/actions/admin";
import { UserRoleForm } from "@/components/admin/user-role-form";
import { Alert } from "@/components/ui/alert";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { StatusStamp } from "@/components/ui/status-stamp";

export const metadata: Metadata = { title: "Admin · Users" };

const LIMIT = 10;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin/users");
  if (!session.user.roles.includes("ADMIN")) redirect("/dashboard?denied=1");

  const sp = await searchParams;
  const page = pageParam(sp.page);
  const result = await api<PublicUser[]>(`/users?page=${page}&limit=${LIMIT}`, {
    token: session.token,
  });

  const users = result.data ?? [];
  const total = result.meta?.total ?? 0;
  const totalPages = result.meta?.totalPages ?? Math.max(1, Math.ceil(total / LIMIT));
  const error = param(sp.error);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-muted-foreground">Admin</p>
          <h1 className="mt-1 text-4xl text-ink">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.ok
              ? `${total} registered ${total === 1 ? "account" : "accounts"}`
              : "Users could not be loaded."}
          </p>
        </div>
        <StatusStamp status="ADMIN" label="Admin only" />
      </header>

      <div className="mt-4 space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        {param(sp.deactivated) === "1" && (
          <Alert tone="info">Account deactivated. It can no longer log in.</Alert>
        )}
        <Alert tone="warning" title="Deactivating is not deleting">
          The API marks accounts inactive instead of removing them. Role changes take effect on
          the user&apos;s next login.
        </Alert>
      </div>

      <div className="mt-6">
        {!result.ok ? (
          <ErrorState title="Users could not be loaded" description={result.message} />
        ) : users.length > 0 ? (
          <ul className="space-y-3">
            {users.map((user) => {
              const isSelf = user.id === session.user.id;
              return (
                <li
                  key={user.id}
                  className="rounded-lg border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 bg-accent font-mono text-xs font-semibold text-accent-foreground">
                        {user.fullName
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase() ?? "")
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 truncate font-medium text-ink">
                          {user.fullName}
                          {isSelf && (
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-mono text-secondary-foreground">
                              you
                            </span>
                          )}
                        </p>
                        <p className="truncate font-mono text-xs text-muted-foreground">
                          {user.email}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="size-3" /> {humanize(user.role)}
                          </span>
                          <span aria-hidden>·</span>
                          <span>Joined {formatDate(user.createdAt)}</span>
                          <span aria-hidden>·</span>
                          <span className={user.isActive ? "text-moss" : "text-crimson"}>
                            {user.isActive ? "Active" : "Deactivated"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-start gap-3">
                      <UserRoleForm userId={user.id} role={user.role} disabled={isSelf} />
                      {!isSelf && user.isActive && (
                        <form action={deactivateUserAction.bind(null, user.id)}>
                          <button
                            type="submit"
                            className="h-8 rounded-md border border-crimson/40 px-3 text-xs font-medium text-crimson hover:bg-crimson/10"
                          >
                            Deactivate
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState title="No users on this page" />
        )}
      </div>

      {result.ok && (
        <Pagination
          className="mt-6"
          page={page}
          totalPages={totalPages}
          total={total}
          basePath="/admin/users"
        />
      )}

      <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" /> Admin actions are enforced by the API, not just this
        screen.
      </p>
    </div>
  );
}
