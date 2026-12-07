import "server-only";
import { cookies } from "next/headers";
import type { Role, Session } from "./types";

export const SESSION_COOKIE = "opp_session";
export const ORG_COOKIE = "opp_org";

/** The organization the user is currently managing, chosen by id. */
export async function getSelectedOrgId(): Promise<string | null> {
  const store = await cookies();
  return store.get(ORG_COOKIE)?.value ?? null;
}

interface JwtPayload {
  sub?: string;
  email?: string;
  roles?: Role[];
  exp?: number;
  iat?: number;
}

/** Decodes a JWT payload without verifying the signature (the API verifies it). */
export function decodeJwt(token: string): JwtPayload | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
    const json = Buffer.from(padded, "base64").toString("utf8");
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = decodeJwt(token);
  if (!payload?.sub || !payload.exp || payload.exp * 1000 <= Date.now()) return null;

  return {
    token,
    exp: payload.exp,
    user: {
      id: payload.sub,
      email: payload.email ?? "",
      roles: payload.roles ?? [],
    },
  };
}

export function primaryRole(roles: Role[]): Role {
  if (roles.includes("ADMIN")) return "ADMIN";
  if (roles.includes("EMPLOYER")) return "EMPLOYER";
  return "JOB_SEEKER";
}

export function homeForRole(roles: Role[]): string {
  // Every role lands on the shared dashboard until the role workspaces ship.
  void roles;
  return "/dashboard";
}
