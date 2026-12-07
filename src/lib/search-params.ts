export type RawSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

/** Returns the first value of a search param, trimmed, or undefined. */
export function param(
  value: string | string[] | undefined,
): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  const trimmed = first?.trim();
  return trimmed ? trimmed : undefined;
}

/** Positive integer page number, defaulting to 1. */
export function pageParam(value: string | string[] | undefined): number {
  const raw = param(value);
  const page = Number(raw ?? 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
}
