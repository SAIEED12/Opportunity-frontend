"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { logoutAction } from "@/lib/actions/auth";
import type { AppNotificationPreview } from "@/lib/types";
import { MarkAllRead } from "@/components/notifications/mark-all-read";
import { NotificationRow } from "@/components/notifications/notification-row";

export interface NavItem {
  href: string;
  label: string;
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function linkClass(active: boolean, size: "sm" | "lg" = "sm"): string {
  return cn(
    "inline-flex items-center rounded-full font-medium transition-colors duration-150",
    size === "sm" ? "h-9 px-3 text-sm" : "min-h-11 w-full px-3 text-base",
    active
      ? "bg-primary-foreground/15 text-primary-foreground"
      : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground",
  );
}

type OpenMenu = "work" | "account" | "bell" | null;

export function SiteNav({
  user,
  roleLabel,
  primary,
  work,
  notifications = [],
  unreadCount = 0,
}: {
  user: { email: string; name?: string } | null;
  roleLabel: string | null;
  primary: NavItem[];
  work: NavItem[];
  notifications?: AppNotificationPreview[];
  unreadCount?: number;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const workRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!openMenu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !workRef.current?.contains(target) &&
        !accountRef.current?.contains(target) &&
        !bellRef.current?.contains(target)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openMenu]);

  const displayName = user?.name?.trim() || user?.email.split("@")[0] || "Account";
  const avatarText =
    (user?.name?.trim()
      ? user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
      : user?.email.slice(0, 2)
    )?.toUpperCase() ?? "?";

  const workActive = work.some((item) => isActive(pathname, item.href));
  const accountLinks: NavItem[] = [
    { href: "/profile", label: "Profile" },
    { href: "/dashboard", label: "Dashboard" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-ink/95 text-primary-foreground backdrop-blur-md transition-[border-color,box-shadow] duration-200 [&_a:focus-visible]:outline-marigold [&_button:focus-visible]:outline-marigold",
        scrolled ? "border-primary-foreground/10 shadow-soft" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Opportunity home"
        >
          <span className="grid size-8 place-items-center rounded-[6px] border border-primary-foreground/20 bg-primary-foreground/10 font-display text-lg leading-none text-primary-foreground">
            O
          </span>
          <span className="hidden font-display text-xl tracking-tight text-primary-foreground font-bold sm:inline">
            Opportunity
          </span>
          <span aria-hidden className="mt-0.5 size-1.5 rounded-full bg-marigold" />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
          {primary.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMenus}
                className={linkClass(active)}
              >
                {item.label}
              </Link>
            );
          })}

          {work.length > 0 && (
            <div className="relative" ref={workRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === "work"}
                onClick={() => setOpenMenu((menu) => (menu === "work" ? null : "work"))}
                className={cn(
                  linkClass(workActive),
                  "gap-1.5",
                  openMenu === "work" && "bg-primary-foreground/15 text-primary-foreground",
                )}
              >
                My Work
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    openMenu === "work" && "rotate-180",
                  )}
                  aria-hidden
                />
              </button>
              {openMenu === "work" && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-56 rounded-lg border border-border bg-popover p-1.5 shadow-panel"
                >
                  {work.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={closeMenus}
                      className={cn(
                        "flex min-h-10 items-center rounded-md px-3 text-sm transition-colors hover:bg-muted",
                        isActive(pathname, item.href)
                          ? "bg-primary/10 font-medium text-ink"
                          : "text-foreground/80",
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                aria-label={
                  unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications"
                }
                aria-expanded={openMenu === "bell"}
                aria-controls="notifications-panel"
                onClick={() =>
                  setOpenMenu((menu) => (menu === "bell" ? null : "bell"))
                }
                className={cn(
                  "relative grid size-11 place-items-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground transition-colors duration-150 hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marigold",
                  openMenu === "bell" && "bg-primary-foreground/15",
                )}
              >
                <Bell className="size-5" aria-hidden />
                {unreadCount > 0 && (
                  <span
                    aria-hidden
                    className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 font-mono text-[10px] leading-none font-semibold text-ink"
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {openMenu === "bell" && (
                <div
                  id="notifications-panel"
                  className="fixed inset-x-4 top-[4.5rem] overflow-hidden rounded-lg border border-border bg-popover shadow-panel sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[22rem]"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
                    <p className="text-sm font-medium text-ink">Notifications</p>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] tracking-wide text-accent-foreground uppercase">
                        {unreadCount} new
                      </span>
                    )}
                  </div>

                  {notifications.length > 0 ? (
                    <div className="max-h-[min(24rem,60vh)] divide-y divide-border overflow-y-auto overscroll-contain">
                      {notifications.slice(0, 4).map((notification) => (
                        <NotificationRow
                          key={notification.id}
                          notification={notification}
                          timeLabel={notification.timeLabel}
                          compact
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No notifications yet.
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
                    {unreadCount > 0 ? <MarkAllRead variant="panel" /> : <span />}
                    <Link
                      href="/notifications"
                      onClick={closeMenus}
                      className="text-xs font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
                    >
                      View all
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="relative hidden md:block" ref={accountRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === "account"}
                onClick={() =>
                  setOpenMenu((menu) => (menu === "account" ? null : "account"))
                }
                className="flex min-h-10 items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-2 py-1.5 text-left text-primary-foreground transition-colors hover:bg-primary-foreground/15"
              >
                <span className="grid size-7 place-items-center rounded-full bg-primary-foreground font-mono text-[11px] font-semibold text-ink">
                  {avatarText}
                </span>
                <span className="hidden leading-tight lg:block">
                  <span className="block max-w-36 truncate text-xs font-medium">
                    {displayName}
                  </span>
                  <span className="eyebrow block text-[10px] text-primary-foreground/60">
                    {roleLabel}
                  </span>
                </span>
                <ChevronDown className="mr-1 size-3.5 text-primary-foreground/70" aria-hidden />
              </button>
              {openMenu === "account" && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-60 rounded-lg border border-border bg-popover p-1.5 shadow-panel"
                >
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-medium">{displayName}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
                    {roleLabel && (
                      <span className="eyebrow mt-1.5 inline-flex rounded-full bg-accent px-2 py-0.5 text-[10px] text-accent-foreground">
                        {roleLabel}
                      </span>
                    )}
                  </div>
                  {accountLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex min-h-10 items-center gap-2 rounded-md px-3 text-sm text-foreground/80 transition-colors hover:bg-muted"
                    >
                      {item.href === "/profile" ? (
                        <UserRound className="size-4" aria-hidden />
                      ) : (
                        <LayoutDashboard className="size-4" aria-hidden />
                      )}
                      {item.label}
                    </Link>
                  ))}
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-sm text-foreground/80 transition-colors hover:bg-muted"
                    >
                      <LogOut className="size-4" aria-hidden />
                      Log out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center rounded-full bg-marigold px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-marigold/90"
              >
                Join
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-md border border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground transition-colors hover:bg-primary-foreground/15 md:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-primary-foreground/15 bg-ink md:hidden">
          <nav
            className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4"
            aria-label="Mobile"
          >
            {primary.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                onClick={closeMenus}
                className={linkClass(isActive(pathname, item.href), "lg")}
              >
                {item.label}
              </Link>
            ))}

            {work.length > 0 && (
              <div className="mt-2 border-t border-primary-foreground/15 pt-2">
                <p className="eyebrow px-3 py-1 text-primary-foreground/60">My Work</p>
                {work.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    onClick={closeMenus}
                    className={linkClass(isActive(pathname, item.href), "lg")}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-2 border-t border-primary-foreground/15 pt-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2">
                    <span className="grid size-10 place-items-center rounded-full bg-primary-foreground font-mono text-xs font-semibold text-ink">
                      {avatarText}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{displayName}</p>
                      <p className="truncate text-xs text-primary-foreground/60">{user.email}</p>
                      {roleLabel && (
                        <span className="eyebrow mt-0.5 inline-flex rounded-full bg-accent px-2 py-0.5 text-[10px] text-accent-foreground">
                          {roleLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  {accountLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className={linkClass(isActive(pathname, item.href), "lg")}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <form action={logoutAction}>
                    <button type="submit" className={cn(linkClass(false, "lg"), "gap-2")}>
                      <LogOut className="size-4" aria-hidden />
                      Log out
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-col gap-2 p-1">
                  <Link href="/login" className={linkClass(false, "lg")}>
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-marigold px-4 text-sm font-medium text-ink"
                  >
                    Join Opportunity
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
