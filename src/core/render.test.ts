import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { THEMES } from "../themes.ts";
import type { SiteConfig } from "./config.ts";
import { DEFAULT_CREDIT_URL } from "./config.ts";
import { DEFAULT_EMAIL_LINK } from "./email.ts";
import type { Post } from "./post.ts";
import { categoryPath, followPath, itemPath, postPath, renderSite, tagPath } from "./render.ts";
import { buildModel } from "./site.ts";
import { esc, slugify } from "./text.ts";
import type { Frame, Slots } from "./theme.ts";

const EVIL = "<x-evil>";
const config: SiteConfig = {
  title: `Site ${EVIL}`,
  author: `Author ${EVIL}`,
  description: `About ${EVIL}`,
  lang: "en",
  url: "https://example.com/blog/",
  base: null,
  theme: "plain",
  credit: true,
  creditUrl: DEFAULT_CREDIT_URL,
  emailLink: DEFAULT_EMAIL_LINK,
};
const paths = { base: "/blog/", origin: "https://example.com/blog/" };

// Small pools, so posts share items, categories and tags; names carry markup and odd spellings.
const name = fc.constantFrom("Cello", "cello", "Home", `Odd ${EVIL}`, "Café", "rust & bone");
const arbPost = fc
  .record({
    day: fc.integer({ min: 1, max: 28 }),
    hour: fc.integer({ min: 0, max: 23 }),
    slug: fc.constantFrom("a", "b", "c", "d-e"),
    title: fc.string().map((s) => s + EVIL),
    item: fc.constantFrom("cello-scales", "renew-licence", "stretch"),
    category: name,
    tags: fc.uniqueArray(name, { maxLength: 3, selector: (t) => slugify(t) }),
    body: fc.string().map((s) => `${s}\n\n${EVIL} <script>x</script> [l](javascript:alert(1))`),
    author: fc.option(fc.constantFrom("Sam", `Partner ${EVIL}`), { nil: null }),
  })
  .map(
    (r): Post => ({
      dir: `2026-12-${String(r.day).padStart(2, "0")}-${r.slug}`,
      title: r.title,
      date: `2026-12-${String(r.day).padStart(2, "0")}T${String(r.hour).padStart(2, "0")}:00:00-08:00`,
      time: Date.UTC(2026, 11, r.day, r.hour + 8),
      item: r.item,
      itemName: r.item,
      category: r.category,
      categorySlug: slugify(r.category),
      tags: r.tags.map((t) => ({ name: t, slug: slugify(t) })),
      video: null,
      images: [],
      author: r.author,
      body: r.body,
    }),
  );
// Folder names are unique in a real repo.
const arbPosts = fc.uniqueArray(arbPost, { maxLength: 12, selector: (p) => p.dir });

const entryIds = (feed: string): string[] => [...feed.matchAll(/<id>([^<]*)<\/id>/g)].map((m) => m[1] ?? "").slice(1);
const url = (p: Post): string => paths.origin + postPath(p);

describe("renderSite (ADR-0008's properties)", () => {
  it("puts every post in exactly the feeds of its category, its tags and the site", () => {
    fc.assert(
      fc.property(arbPosts, (posts) => {
        const theme = THEMES.get("plain")!;
        const files = renderSite(buildModel(config, paths, posts), theme);
        expect(new Set(entryIds(files.get("feed.xml")!))).toEqual(new Set(posts.map(url)));
        const cats = new Set(posts.map((p) => p.categorySlug));
        for (const c of cats) {
          const want = posts.filter((p) => p.categorySlug === c).map(url);
          expect(new Set(entryIds(files.get(`${categoryPath(c)}feed.xml`)!))).toEqual(new Set(want));
        }
        const tags = new Set(posts.flatMap((p) => p.tags.map((t) => t.slug)));
        for (const t of tags) {
          const want = posts.filter((p) => p.tags.some((x) => x.slug === t)).map(url);
          expect(new Set(entryIds(files.get(`${tagPath(t)}feed.xml`)!))).toEqual(new Set(want));
        }
        // No feed for a category or tag no post has.
        const feeds = [...files.keys()].filter((k) => k.endsWith("feed.xml"));
        expect(feeds.length).toBe(1 + cats.size + tags.size);
      }),
    );
  });

  it("lists exactly an item's posts on its page, newest first", () => {
    fc.assert(
      fc.property(arbPosts, (posts) => {
        const files = renderSite(buildModel(config, paths, posts), THEMES.get("plain")!);
        for (const item of new Set(posts.map((p) => p.item))) {
          const page = files.get(`${itemPath(item)}index.html`)!;
          const listed = [...page.matchAll(/class="p-name u-url" href="([^"]*)"/g)].map((m) => m[1]);
          const want = posts
            .filter((p) => p.item === item)
            .sort((a, b) => b.time - a.time || (a.dir < b.dir ? 1 : -1))
            .map((p) => paths.base + postPath(p));
          expect(listed).toEqual(want);
        }
      }),
    );
  });

  it("signs each post's page and feed entry with its own author, or the site's (ADR-0016)", () => {
    fc.assert(
      fc.property(arbPosts, (posts) => {
        const files = renderSite(buildModel(config, paths, posts), THEMES.get("plain")!);
        const feed = files.get("feed.xml")!;
        for (const p of posts) {
          const page = files.get(`${postPath(p)}index.html`)!;
          const byline = /class="p-author h-card">([^<]*)</.exec(page)?.[1];
          expect(byline, p.dir).toBe(esc(p.author ?? config.author));
          const entry = feed.split("<entry>").find((e) => e.includes(`${paths.origin}${postPath(p)}<`)) ?? "";
          const named = /<author><name>([^<]*)<\/name><\/author>/.exec(entry)?.[1] ?? null;
          expect(named, p.dir).toBe(p.author === null ? null : esc(p.author));
        }
      }),
    );
  });

  it("lets nothing unescaped from a post or the config reach a page or feed", () => {
    fc.assert(
      fc.property(arbPosts, (posts) => {
        const files = renderSite(buildModel(config, paths, posts), THEMES.get("plain")!);
        // ADR-0013: the site's own share module is the one script allowed, and only on post pages.
        const own = `<script type="module" src="${paths.base}theme/share.js"></script>`;
        for (const [path, text] of files) {
          expect(text, path).not.toContain(EVIL);
          const owned = text.split(own).length - 1;
          expect(owned, path).toBe(path.startsWith("posts/") ? 1 : 0);
          expect(text.replace(own, ""), path).not.toMatch(/<script|href="javascript:/i);
        }
      }),
    );
  });

  it("puts the footer, with the credit, on every page, and drops the credit when it's off", () => {
    fc.assert(
      fc.property(arbPosts, fc.boolean(), (posts, credit) => {
        const files = renderSite(buildModel({ ...config, credit }, paths, posts), THEMES.get("plain")!);
        for (const [path, text] of files) {
          if (!path.endsWith(".html")) continue;
          expect(text, path).toContain('class="follow"');
          expect(text.includes(`href="${DEFAULT_CREDIT_URL}"`), path).toBe(credit);
        }
      }),
    );
  });
});

describe("following: one Follow page (story W6, ADR-0018)", () => {
  const unescape = (s: string): string => s.replaceAll("&amp;", "&");
  const emailHrefs = (html: string): string[] => [...html.matchAll(/<a class="email-link" href="([^"]*)"/g)].map((m) => unescape(m[1] ?? ""));

  it("gives each category one email link on the Follow page, for exactly its feed, and each category page one link there", () => {
    fc.assert(
      fc.property(arbPosts, (posts) => {
        const model = buildModel(config, paths, posts);
        const files = renderSite(model, THEMES.get("plain")!);
        const follow = files.get(`${followPath}index.html`) ?? "";
        const links = emailHrefs(follow).map((h) => new URL(h).searchParams.get("url"));
        expect(links).toEqual(model.categories.map((g) => `${paths.origin}${categoryPath(g.slug)}feed.xml`));
        for (const g of model.categories) {
          const page = files.get(`${categoryPath(g.slug)}index.html`) ?? "";
          expect(page.split(`href="${paths.base}${followPath}#cat-${g.slug}"`)).toHaveLength(2);
          expect(follow).toContain(`id="cat-${g.slug}"`);
        }
        for (const [path, text] of files) if (path !== `${followPath}index.html`) expect(emailHrefs(text), path).toEqual([]);
      }),
    );
  });

  it("offers the whole site by email on the Follow page, and no email link anywhere when it's off", () => {
    fc.assert(
      fc.property(arbPosts, fc.boolean(), (posts, on) => {
        const files = renderSite(buildModel({ ...config, emailLink: on ? DEFAULT_EMAIL_LINK : null }, paths, posts), THEMES.get("plain")!);
        const whole = `https://feedrabbit.com/subscriptions/new?url=${encodeURIComponent(`${paths.origin}feed.xml`)}`;
        expect(unescape(files.get(`${followPath}index.html`) ?? "").includes(`href="${whole}"`)).toBe(on);
        for (const [path, text] of files) {
          if (!path.endsWith(".html")) continue;
          expect(text, path).toContain(`href="${paths.base}${followPath}"`);
          if (!on) expect(text, path).not.toContain("feedrabbit");
        }
      }),
    );
  });
});

describe("every theme places every slot (ADR-0011)", () => {
  const slots: Slots = { bannerTop: "[TOP]", bannerAfterPost: "[AFTER]", sidebar: "[SIDE]", footer: "[FOOT]" };
  const frame: Frame = {
    lang: "en",
    title: "t",
    siteTitle: "s",
    atHome: false,
    description: "d",
    home: "/",
    canonical: "https://example.com/",
    stylesheets: [],
    feeds: [],
    nav: [],
    scripts: ["/theme/[SCRIPT].js"],
  };
  for (const theme of THEMES.values()) {
    it(theme.name, () => {
      const page = theme.page(frame, theme.post("<article>a</article>", "more", slots), slots);
      for (const marker of ["[TOP]", "[AFTER]", "[SIDE]", "[FOOT]"]) expect(page).toContain(marker);
      // ADR-0013: and loads the page's scripts, as modules.
      expect(page).toContain('<script type="module" src="/theme/[SCRIPT].js"></script>');
      const order = ["[TOP]", "<article>", "[AFTER]", "[FOOT]"].map((m) => page.indexOf(m));
      expect(order).toEqual([...order].sort((a, b) => a - b));
    });
  }
});
