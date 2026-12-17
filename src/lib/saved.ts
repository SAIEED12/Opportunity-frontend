import "server-only";

import { api } from "@/lib/api";
import type { SavedOpportunity, SavedOpportunityTargetType } from "@/lib/types";

/**
 * Finds the saved row for one target so detail pages can render the toggle
 * state. There is no single-target lookup endpoint, so walk the saved list.
 */
export async function findSavedOpportunity(
  token: string,
  targetType: SavedOpportunityTargetType,
  targetId: string,
): Promise<SavedOpportunity | null> {
  let page = 1;
  let totalPages = 1;

  do {
    const result = await api<SavedOpportunity[]>(
      `/saved-opportunities?targetType=${targetType}&page=${page}&limit=100`,
      { token },
    );
    if (!result.ok) return null;

    const match = (result.data ?? []).find((row) => row.targetId === targetId);
    if (match) return match;

    totalPages = Number(result.meta?.totalPages ?? 1);
    page += 1;
  } while (page <= totalPages);

  return null;
}
