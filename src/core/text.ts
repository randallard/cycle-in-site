// Escaping, slugs and dates. Everything that reaches HTML or XML from a post or the config goes
// through `esc` (ADR-0008: nothing unescaped reaches the HTML).

const ENTITIES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// Characters XML 1.0 forbids outright. HTML tolerates most of them, but feeds would not parse.
// eslint-disable-next-line no-control-regex
const FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;

/** Escape text for HTML or XML content and for quoted attribute values. */
export function esc(s: string): string {
  return s.replace(FORBIDDEN, "").replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);
}

/** A URL-safe slug: lower case ASCII letters and digits joined by single hyphens. */
export function slugify(s: string): string {
  const slug = s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug === "" ? "untitled" : slug;
}

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ISO 8601 with a required offset, as ADR-0012 asks: the author's own wall-clock time is kept.
export const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-13T14:20:00-08:00" → "13 Dec 2026": the author's date, whatever the build's zone. */
export function displayDate(iso: string): string {
  const m = ISO_DATE.exec(iso);
  if (m === null) return iso;
  const [, y, mo, d] = m;
  return `${String(Number(d))} ${MONTHS[Number(mo) - 1] ?? ""} ${y ?? ""}`;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-13T14:20:00-08:00" → "December 2026": the heading a post sits under, in the author's zone. */
export function monthHeading(iso: string): string {
  const m = ISO_DATE.exec(iso);
  if (m === null) return iso;
  return `${MONTH_NAMES[Number(m[2]) - 1] ?? ""} ${m[1] ?? ""}`;
}

/** "2026-12-05T08:00:00-08:00" → "5": the day of the author's month. */
export function dayOfMonth(iso: string): string {
  const m = ISO_DATE.exec(iso);
  return m === null ? "" : String(Number(m[3]));
}
