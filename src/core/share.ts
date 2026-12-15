// Story W5 (ADR-0013): share links on every post. Each opens the platform's own post box, filled in;
// no credentials, no API, no third-party script. Pure: a post's title, address and first image in,
// links and a caption out.

export interface ShareInput {
  readonly title: string;
  /** The post's absolute address. */
  readonly url: string;
  /** The post's first image, absolute, if it has one (Pinterest pins an image). */
  readonly image?: string | undefined;
  readonly tags: readonly { readonly slug: string; readonly name: string }[];
}

export interface ShareLink {
  readonly id: "facebook" | "x" | "bluesky" | "threads" | "pinterest";
  readonly label: string;
  readonly href: string;
}

/** Bluesky's post limit, in grapheme clusters. */
export const BLUESKY_MAX = 300;

const enc = encodeURIComponent;

const graphemes = (s: string): string[] => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((g) => g.segment);

/** "title url", with the title shortened (…) so the whole fits in `max` graphemes. The link is never cut. */
export function fitText(title: string, url: string, max: number): string {
  const room = max - graphemes(url).length - 1;
  const t = graphemes(title);
  if (t.length <= room) return `${title} ${url}`;
  if (room <= 1) return url;
  return `${t.slice(0, room - 1).join("").trimEnd()}… ${url}`;
}

export function shareLinks(p: ShareInput): ShareLink[] {
  const links: ShareLink[] = [
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(p.url)}` },
    { id: "x", label: "X", href: `https://x.com/intent/post?text=${enc(p.title)}&url=${enc(p.url)}` },
    { id: "bluesky", label: "Bluesky", href: `https://bsky.app/intent/compose?text=${enc(fitText(p.title, p.url, BLUESKY_MAX))}` },
    { id: "threads", label: "Threads", href: `https://www.threads.com/intent/post?text=${enc(p.title)}&url=${enc(p.url)}` },
  ];
  if (p.image !== undefined) {
    links.push({
      id: "pinterest",
      label: "Pinterest",
      href: `https://www.pinterest.com/pin/create/button/?url=${enc(p.url)}&media=${enc(p.image)}&description=${enc(p.title)}`,
    });
  }
  return links;
}

/** The text a Mastodon post starts with: Mastodon's `/share?text=` takes it all in one. */
export const mastodonText = (p: Pick<ShareInput, "title" | "url">): string => `${p.title} ${p.url}`;

/** For Instagram, which has no share link: the caption to paste in the app. Tags become hashtags
 * (letters and digits only, as Instagram reads them); links aren't clickable there, so the address
 * is last, for anyone who types it. */
export function instagramCaption(p: ShareInput): string {
  const tags = [...new Set(p.tags.map((t) => t.slug.replace(/-/g, "")).filter((t) => t !== ""))].map((t) => `#${t}`);
  return [p.title, ...(tags.length > 0 ? [tags.join(" ")] : []), p.url].join("\n\n");
}

const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;

/** The Mastodon server someone typed, as a host name, or null. Takes `mastodon.social`,
 * `https://mastodon.social/@me`, `@me@mastodon.social` or `me@mastodon.social`. */
export function mastodonServer(raw: string): string | null {
  let s = raw.trim().toLowerCase();
  const handle = /^@?[^@\s/]+@([^@\s/]+)$/.exec(s);
  if (handle !== null) s = handle[1] ?? "";
  s = s.replace(/^https?:\/\//, "").replace(/[/?#].*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
  return HOST.test(s) ? s : null;
}

/** Mastodon's own share page on that server, holding the text. */
export const mastodonUrl = (server: string, text: string): string => `https://${server}/share?text=${enc(text)}`;
