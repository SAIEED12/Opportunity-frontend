const LOCALE = "en";

const plainNumber = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 2,
});

function toDate(value: string | Date): Date {
  return typeof value === "string" ? new Date(value) : value;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** ISO timestamp to the `YYYY-MM-DD` value a date input expects. */
export function dateInputValue(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  const days = Math.round((date.getTime() - Date.now()) / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${Math.abs(days)} days ago`;
}

/** "Posted today", "Posted 2d ago", "Posted 3w ago". */
export function formatPosted(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted 1d ago";
  if (days < 30) return `Posted ${days}d ago`;
  if (days < 60) return "Posted 1mo ago";
  return `Posted ${Math.floor(days / 30)}mo ago`;
}

/**
 * Formats an amount with a record's own currency code. Nothing is assumed
 * about which currency a listing uses; without one the number stands alone.
 */
export function formatMoney(
  value: string | number | null | undefined,
  currency?: string | null,
): string {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (Number.isNaN(amount)) return "—";

  const code = currency?.trim().toUpperCase();
  if (!code) return plainNumber.format(amount);

  try {
    return new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Unknown currency code: keep the code visible rather than guessing.
    return `${code} ${plainNumber.format(amount)}`;
  }
}

/** "USD 1,000 – 2,000", "USD 1,000+", or "Up to USD 2,000". */
export function formatMoneyRange(
  min: string | number | null | undefined,
  max: string | number | null | undefined,
  currency?: string | null,
): string {
  const hasMin = min !== null && min !== undefined && min !== "" && !Number.isNaN(Number(min));
  const hasMax = max !== null && max !== undefined && max !== "" && !Number.isNaN(Number(max));

  if (hasMin && hasMax) {
    const low = formatMoney(min, currency);
    const high = plainNumber.format(Number(max));
    return Number(min) === Number(max) ? low : `${low} – ${high}`;
  }
  if (hasMin) return `${formatMoney(min, currency)}+`;
  if (hasMax) return `Up to ${formatMoney(max, currency)}`;
  return "Budget not listed";
}

/**
 * Month + year for date-only values ("YYYY-MM-DD") without a timezone shift,
 * used by profile history entries.
 */
export function formatMonthYear(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00Z`)
      : toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALE, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "Jan 2020 – Present", "Jan 2020 – Jun 2023", or a single date when partial. */
export function formatDateRange(
  start: string | Date | null | undefined,
  end: string | Date | null | undefined,
  current = false,
): string {
  const from = formatMonthYear(start);
  const to = current ? "Present" : formatMonthYear(end);
  if (from && to) return `${from} – ${to}`;
  if (from) return from;
  if (to) return `Until ${to}`;
  return "";
}

export function humanize(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function truncate(value: string, length = 160): string {
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value;
}

/**
 * Compact, locale-neutral activity stamp: "Just now", "12m ago", "3h ago",
 * "2d ago", then a calendar date. Shared by the inbox and notification lists.
 */
export function formatRelativeTime(
  value: string | Date | null | undefined,
): string {
  if (!value) return "—";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "—";

  const minutes = Math.round((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
