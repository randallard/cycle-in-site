// Story W5 (ADR-0013): share links, the Bluesky fit, the Mastodon server, the Instagram caption.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { BLUESKY_MAX, fitText, instagramCaption, mastodonServer, mastodonUrl, shareLinks } from "./share.ts";

const graphemes = (s: string): number => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].length;
const title = fc.oneof(fc.string({ maxLength: 400 }), fc.string({ unit: "grapheme", maxLength: 400 }), fc.constantFrom("a & b", "#tag ?q=1", "émigré 👩‍👩‍👧"));
const url = fc.webUrl({ withQueryParameters: true, withFragments: true }).filter((u) => u.length < 200);
const label = fc.stringMatching(/^[a-z0-9]([a-z0-9-]{0,20}[a-z0-9])?$/);
const host = fc.tuple(fc.array(label, { minLength: 1, maxLength: 3 }), fc.stringMatching(/^[a-z][a-z0-9]{1,8}$/)).map(([ls, tld]) => [...ls, tld].join("."));

describe("share links", () => {
  it("are https, open each platform's own post box, and carry the title and address intact", () => {
    fc.assert(
      fc.property(title, url, fc.option(url, { nil: undefined }), (t, u, img) => {
        const links = shareLinks({ title: t, url: u, image: img, tags: [] });
        expect(links.map((l) => l.id)).toEqual(["facebook", "x", "bluesky", "threads", ...(img !== undefined ? ["pinterest"] : [])]);
        for (const l of links) {
          const h = new URL(l.href);
          expect(h.protocol).toBe("https:");
          const q = h.searchParams;
          const all = [...q.values()].join(" ");
          expect(all).toContain(u);
          if (l.id === "x" || l.id === "threads") expect(q.get("text")).toBe(t);
          if (l.id === "pinterest") expect(q.get("media")).toBe(img);
        }
      }),
    );
  });

  it("fit Bluesky's 300 graphemes without ever cutting the link", () => {
    fc.assert(
      fc.property(title, url, (t, u) => {
        const text = fitText(t, u, BLUESKY_MAX);
        expect(graphemes(text)).toBeLessThanOrEqual(BLUESKY_MAX);
        expect(text.endsWith(u)).toBe(true);
        if (graphemes(t) + 1 + graphemes(u) <= BLUESKY_MAX) expect(text).toBe(`${t} ${u}`);
        else expect(text.endsWith(`… ${u}`)).toBe(true);
      }),
    );
  });
});

describe("the Mastodon server", () => {
  it("is found in a name, an address or a handle, and nothing else gets through", () => {
    fc.assert(
      fc.property(host, fc.constantFrom("", "https://", "http://", "@me@", "me@"), fc.constantFrom("", "/", "/@me", "/home?x=1", ":443"), (h, pre, post) => {
        const raw = pre.includes("@") ? `${pre}${h}` : `${pre}${h.toUpperCase()}${post}`;
        expect(mastodonServer(` ${raw} `)).toBe(h);
      }),
    );
    fc.assert(
      fc.property(fc.string({ maxLength: 60 }), (s) => {
        const got = mastodonServer(s);
        if (got !== null) expect(got).toMatch(/^[a-z0-9.-]+$/);
      }),
    );
    for (const bad of ["", "mastodon", "javascript:alert(1)", "a b.social", "-x.social", "x.social@evil", "http://"]) expect(mastodonServer(bad)).toBeNull();
  });

  it("shares to the server's own /share page", () => {
    expect(mastodonUrl("mastodon.social", "Hi & bye https://a.example/p/")).toBe("https://mastodon.social/share?text=Hi%20%26%20bye%20https%3A%2F%2Fa.example%2Fp%2F");
  });
});

describe("the Instagram caption", () => {
  it("has the title, the tags as hashtags Instagram reads, and the address last", () => {
    const c = instagramCaption({
      title: "Bar 12, clean",
      url: "https://me.github.io/site/posts/2026-12-14-cello/",
      tags: [
        { slug: "cello", name: "Cello" },
        { slug: "left-hand", name: "Left hand" },
        { slug: "lefthand", name: "lefthand" },
      ],
    });
    expect(c).toBe("Bar 12, clean\n\n#cello #lefthand\n\nhttps://me.github.io/site/posts/2026-12-14-cello/");
    expect(instagramCaption({ title: "T", url: "https://x.example/", tags: [] })).toBe("T\n\nhttps://x.example/");
  });
});
