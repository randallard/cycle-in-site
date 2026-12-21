// Atom (RFC 4287) feeds: one for the whole site, one per category, one per tag (story W4).
import type { Post } from "./post.ts";
import { esc } from "./text.ts";

export interface FeedSpec {
  /** Absolute URL of the feed itself; also its id. */
  readonly self: string;
  /** Absolute URL of the page the feed mirrors. */
  readonly page: string;
  readonly title: string;
  readonly author: string;
  readonly posts: readonly Post[];
  /** A post's absolute URL. */
  readonly postUrl: (p: Post) => string;
  /** A post's content as HTML, with absolute links. */
  readonly content: (p: Post) => string;
}

// A fixed date for an empty feed, so the same input always builds the same output.
const EMPTY_UPDATED = "1970-01-01T00:00:00Z";

export function atomFeed(f: FeedSpec): string {
  const updated = f.posts[0]?.date ?? EMPTY_UPDATED;
  const entries = f.posts.map((p) => {
    const url = esc(f.postUrl(p));
    const cats = [p.category, ...p.tags.map((t) => t.name)].map((c) => `    <category term="${esc(c)}"/>`).join("\n");
    return [
      "  <entry>",
      `    <id>${url}</id>`,
      `    <title>${esc(p.title)}</title>`,
      `    <link rel="alternate" type="text/html" href="${url}"/>`,
      `    <published>${esc(p.date)}</published>`,
      `    <updated>${esc(p.date)}</updated>`,
      // ADR-0016: a post's own author, where it has one, over the feed's.
      ...(p.author === null ? [] : [`    <author><name>${esc(p.author)}</name></author>`]),
      cats,
      `    <content type="html">${esc(f.content(p))}</content>`,
      "  </entry>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <id>${esc(f.self)}</id>`,
    `  <title>${esc(f.title)}</title>`,
    `  <updated>${esc(updated)}</updated>`,
    `  <author><name>${esc(f.author)}</name></author>`,
    `  <link rel="self" type="application/atom+xml" href="${esc(f.self)}"/>`,
    `  <link rel="alternate" type="text/html" href="${esc(f.page)}"/>`,
    ...entries,
    "</feed>",
    "",
  ].join("\n");
}
