// Story W6, first step (ADR-0014): no sending service. Each category page, and the footer for the
// whole site, links to a reader-side feed-to-email service with that feed's address filled in.
// Which service is the site's `email_link`: a web address with `{feed}` where the feed goes.

/** Feedrabbit's own new-subscription page takes the feed in `?url=` and keeps it filled in. */
export const DEFAULT_EMAIL_LINK = "https://feedrabbit.com/subscriptions/new?url={feed}";

const PLACEHOLDER = "{feed}";

/** Why `template` can't be an `email_link`, or null when it can. */
export function emailLinkProblem(template: string): string | null {
  if (template.split(PLACEHOLDER).length !== 2) return `must hold ${PLACEHOLDER} exactly once, where the feed's address goes`;
  let u: URL;
  try {
    u = new URL(template.replace(PLACEHOLDER, "x"));
  } catch {
    return "must be a full web address, like https://feedrabbit.com/subscriptions/new?url={feed}";
  }
  return u.protocol === "https:" ? null : "must start with https://";
}

/** The link for one feed. The feed's address is encoded, so it can't break out of the parameter. */
export const emailLink = (template: string, feedUrl: string): string =>
  template.replace(PLACEHOLDER, encodeURIComponent(feedUrl));
