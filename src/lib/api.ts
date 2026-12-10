import "server-only";
import type { ApiEnvelope, ApiMeta } from "./types";

const API_BASE_URL =
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:5001";

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  message: string;
  data: T | null;
  meta: ApiMeta | null;
  fieldErrors?: Record<string, string[]>;
}

interface ApiOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  token?: string;
  body?: unknown;
  /** Public pages: cache this many seconds. Authenticated calls are never cached. */
  revalidate?: number;
  tags?: string[];
}

type RawJson = ApiEnvelope<unknown> & {
  statusCode?: number;
  error?: string;
  accessToken?: string;
};

function joinMessage(message: unknown): string {
  if (Array.isArray(message)) {
    return message.filter((m): m is string => typeof m === "string").join(" ");
  }
  return typeof message === "string" ? message : "";
}

/**
 * Turns the API's varied success shapes into one envelope:
 * `{ data, meta }` for lists, the payload itself for single resources.
 */
function unwrap(json: RawJson | null) {
  if (!json || typeof json !== "object") {
    return { data: null, meta: null as ApiMeta | null, message: "" };
  }
  const message = joinMessage(json.message);
  if ("data" in json) {
    const meta: ApiMeta | null =
      json.meta ??
      (typeof json.total === "number"
        ? {
            total: json.total,
            page: Number(json.page ?? 1),
            limit: Number(json.limit ?? 10),
            totalPages: Number(json.totalPages ?? 1),
            ...(typeof json.unreadCount === "number"
              ? { unreadCount: json.unreadCount }
              : {}),
          }
        : null);
    return { data: json.data, meta, message };
  }
  return { data: json, meta: null, message };
}

export async function api<T>(
  path: string,
  { method = "GET", token, body, revalidate, tags }: ApiOptions = {},
): Promise<ApiResult<T>> {
  const cacheOptions: RequestInit["cache"] =
    revalidate !== undefined && !token ? undefined : token || method !== "GET" ? "no-store" : undefined;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      cache: cacheOptions,
      ...(revalidate !== undefined && !token
        ? { next: { revalidate, ...(tags ? { tags } : {}) } }
        : {}),
    });
  } catch {
    return {
      ok: false,
      status: 503,
      message: "The API is not reachable. Start the backend on port 5001 and try again.",
      data: null,
      meta: null,
    };
  }

  let json: RawJson | null = null;
  try {
    json = (await response.json()) as RawJson;
  } catch {
    json = null;
  }

  const { data, meta, message } = unwrap(json);

  return {
    ok: response.ok,
    status: response.status,
    message:
      message ||
      (response.ok ? "Success" : `Request failed with status ${response.status}`),
    data: data as T | null,
    meta,
    fieldErrors:
      json && Array.isArray(json.message)
        ? groupValidationErrors(json.message as string[])
        : undefined,
  };
}

/** Groups NestJS ValidationPipe messages ("email must be an email") by field. */
export function groupValidationErrors(messages: string[]): Record<string, string[]> {
  const grouped: Record<string, string[]> = {};
  for (const message of messages) {
    const field = message.split(" ")[0];
    (grouped[field] ??= []).push(message);
  }
  return grouped;
}
