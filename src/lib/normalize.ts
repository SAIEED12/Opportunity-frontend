import type { Job } from "./types";

/**
 * `GET /jobs/mine` runs a raw SQL query, so its rows use database column
 * names (`job_type`, `organization_id`, `created_at`) instead of the entity
 * property names the rest of the API returns. Normalize both shapes.
 */
type RawJob = Job & {
  job_type?: Job["jobType"];
  organization_id?: string;
  created_at?: string;
  updated_at?: string;
};

export function normalizeJob(raw: RawJob): Job {
  return {
    ...raw,
    jobType: raw.jobType ?? raw.job_type ?? "FULL_TIME",
    organizationId: raw.organizationId ?? raw.organization_id ?? "",
    createdAt: raw.createdAt ?? raw.created_at ?? "",
    updatedAt: raw.updatedAt ?? raw.updated_at ?? "",
  };
}
