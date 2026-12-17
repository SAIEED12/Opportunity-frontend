import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "opp_session";
const AUTH_PAGES = ["/login", "/register"];

const PROTECTED: { prefix: string; roles?: string[] }[] = [
  { prefix: "/dashboard" },
  { prefix: "/profile" },
  { prefix: "/applications", roles: ["JOB_SEEKER"] },
  { prefix: "/proposals", roles: ["JOB_SEEKER"] },
  { prefix: "/engagements" },
  { prefix: "/messages" },
  { prefix: "/notifications" },
  { prefix: "/saved", roles: ["JOB_SEEKER"] },
  { prefix: "/organization" },
  { prefix: "/employer", roles: ["EMPLOYER", "ADMIN"] },
  { prefix: "/admin", roles: ["ADMIN"] },
];

interface Payload {
  sub?: string;
  roles?: string[];
  exp?: number;
}

function decode(token: string): Payload | null {
  try {
    const part = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!part) return null;
    const padded = part.padEnd(part.length + ((4 - (part.length % 4)) % 4), "=");
    return JSON.parse(atob(padded)) as Payload;
  } catch {
    return null;
  }
}

function homeFor(roles: string[]): string {
  // Every role lands on the shared dashboard until the role workspaces ship.
  void roles;
  return "/dashboard";
}

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const payload = token ? decode(token) : null;
  const valid = Boolean(
    payload?.sub && payload.exp && payload.exp * 1000 > Date.now(),
  );
  const roles = payload?.roles ?? [];

  if (AUTH_PAGES.some((page) => matches(pathname, page))) {
    if (valid) return NextResponse.redirect(new URL(homeFor(roles), request.url));
    return NextResponse.next();
  }

  const rule = PROTECTED.find((entry) => matches(pathname, entry.prefix));
  if (!rule) return NextResponse.next();

  if (!valid) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }

  if (rule.roles && !rule.roles.some((role) => roles.includes(role))) {
    return NextResponse.redirect(new URL("/dashboard?denied=1", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
