// The site model and a theme in, every page and feed out, as `path → text` (paths relative to the
// output folder). The build owns the post markup and the slots (ADR-0011); the theme places them.
import { emailLink } from "./email.ts";
import { atomFeed } from "./feed.ts";
import { renderMarkdown } from "./markdown.ts";
import type { Post } from "./post.ts";
import type { Group, SiteModel } from "./site.ts";
import { dayOfMonth, displayDate, esc, monthHeading } from "./text.ts";
import type { Frame, Slots, Theme } from "./theme.ts";
import { videoHtml } from "./video.ts";
import { instagramCaption, mastodonText, shareLinks } from "./share.ts";

export const postPath = (p: Post): string => `posts/${p.dir}/`;
export const itemPath = (slug: string): string => `items/${slug}/`;
export const categoryPath = (slug: string): string => `categories/${slug}/`;
export const tagPath = (slug: string): string => `tags/${slug}/`;
/** Every way to follow the site, on one page (ADR-0018). */
export const followPath = "follow/";
/** The share links shown in the row; the rest wait under More… (ADR-0019). */
const SHARE_FIRST = ["bluesky", "facebook", "x"];

/** A post's video, images and notes. `prefix` is where the post's own folder is served from. */
function postContent(p: Post, prefix: string): string {
  const video = p.video === null ? "" : videoHtml(p.video, p.title);
  const images = p.images
    .map((img) => `<figure><img src="${esc(prefix + img.file)}" alt="${esc(img.alt)}" loading="lazy"></figure>`)
    .join("\n");
  return [video, images, renderMarkdown(p.body)].filter((s) => s !== "").join("\n");
}

/** `customCss`: the repo has a `custom.css`, linked after the theme's own (ADR-0011). */
export function renderSite(model: SiteModel, theme: Theme, customCss = false): Map<string, string> {
  const { config, paths } = model;
  const base = paths.base;
  const abs = (path: string): string => paths.origin + path;
  const href = (path: string): string => base + path;
  const files = new Map<string, string>();

  const host = paths.origin.replace(/^https?:\/\//, "");
  const footer = [
    `<p class="follow"><a href="${esc(href(followPath))}">Follow this site</a>: new posts ` +
      `${config.emailLink === null ? "" : "by email, "}in a feed reader, or on Mastodon and Bluesky.</p>`,
    config.credit ? `<p class="credit">Made with <a href="${esc(config.creditUrl)}">cycle-in</a></p>` : "",
  ]
    .filter((s) => s !== "")
    .join("\n");
  const slots: Slots = { bannerTop: "", bannerAfterPost: "", sidebar: "", footer };

  const siteFeed = { title: esc(config.title), href: esc(abs("feed.xml")) };
  const stylesheets = [...theme.stylesheets.map((s) => `theme/${s.as}`), ...(customCss ? ["theme/custom.css"] : [])].map((s) => esc(href(s)));

  // Each category's colour, as cycle-in gives them: alphabetical order onto six hues, then none.
  const catIndex = new Map(model.categories.map((g, i) => [g.slug, i]));
  const catClass = (slug: string): string => {
    const i = catIndex.get(slug) ?? 6;
    return i < 6 ? `cat cat-${String(i + 1)}` : "cat";
  };

  const frame = (title: string, path: string, feeds: Frame["feeds"], scripts: readonly string[] = []): Frame => ({
    lang: esc(config.lang),
    title: title === "" ? esc(config.title) : `${esc(title)} · ${esc(config.title)}`,
    siteTitle: esc(config.title),
    atHome: path === "",
    description: esc(config.description),
    home: esc(href("")),
    canonical: esc(abs(path)),
    stylesheets,
    feeds: [siteFeed, ...feeds],
    nav: [`<a href="${esc(href(followPath))}"${path === followPath ? ' aria-current="page"' : ""}>Follow</a>`],
    scripts: scripts.map((s) => esc(href(s))),
  });

  // Story W5 (ADR-0019, after ADR-0013): one quiet row of share links, Copy link from the script,
  // and the rest (Threads, Pinterest, Mastodon's box and Instagram's caption) under More….
  const share = (p: Post): string => {
    const url = abs(postPath(p));
    const first = p.images[0];
    const image = first !== undefined ? url + first.file : undefined;
    const input = { title: p.title, url, image, tags: p.tags };
    const all = shareLinks(input);
    const li = (l: (typeof all)[number]): string =>
      `<li><a class="share-${l.id}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`;
    const firstLinks = SHARE_FIRST.flatMap((id) => all.filter((l) => l.id === id)).map(li).join("");
    const moreLinks = all.filter((l) => !SHARE_FIRST.includes(l.id)).map(li).join("");
    return `<section class="share" aria-label="Share this post">
<div class="share-row"><span class="share-label">Share</span>
<button type="button" class="share-copylink" data-url="${esc(url)}" hidden>Copy link</button>
<ul class="share-links">${firstLinks}</ul>
<details class="share-more">
<summary>More…</summary>
<div class="share-more-body">
<ul class="share-links">${moreLinks}</ul>
<form class="share-mastodon" data-text="${esc(mastodonText(input))}" hidden>
<label>Mastodon server <input name="server" type="text" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="mastodon.social"></label>
<button type="submit">Share on Mastodon</button>
<span class="share-error" role="alert"></span>
</form>
<div class="share-instagram">
<p><b>Instagram</b> has no share link: post from the app with ${image !== undefined ? "this image and " : ""}this caption.</p>
${first !== undefined && image !== undefined ? `<p><a href="${esc(href(postPath(p)) + first.file)}" download>Save the image</a></p>\n` : ""}<label>Caption <textarea readonly rows="5">${esc(instagramCaption(input))}</textarea></label>
<button type="button" class="share-copy" hidden>Copy caption</button>
</div>
</div>
</details>
</div>
</section>`;
  };

  const catLink = (p: Post): string =>
    `<a class="p-category ${catClass(p.categorySlug)}" href="${esc(href(categoryPath(p.categorySlug)))}">${esc(p.category)}</a>`;
  const itemLink = (p: Post): string => `<a href="${esc(href(itemPath(p.item)))}">${esc(p.itemName)}</a>`;

  const author = (p: Post): string => `<span class="p-author h-card">${esc(p.author ?? config.author)}</span>`;

  // The log: posts under their month, each with its day in the margin. A list leaves out what its
  // page already says (an item page, its item; a category page, its category).
  interface Shown {
    readonly category: boolean;
    readonly item: boolean;
  }
  const entry = (p: Post, shown: Shown): string => {
    const bits = [shown.category ? catLink(p) : "", shown.item ? itemLink(p) : ""].filter((b) => b !== "");
    return (
      `<li class="h-entry"><time class="day dt-published" datetime="${esc(p.date)}">` +
      `<span aria-hidden="true">${esc(dayOfMonth(p.date))}</span><span class="vh">${esc(displayDate(p.date))}</span></time>` +
      `<div class="entry"><a class="p-name u-url" href="${esc(href(postPath(p)))}">${esc(p.title)}</a>` +
      (bits.length > 0 ? `<p class="entry-meta">${bits.join(" ")}</p>` : "") +
      `</div></li>`
    );
  };
  const log = (posts: readonly Post[], shown: Shown = { category: true, item: true }): string => {
    if (posts.length === 0) return `<p class="empty">No posts yet.</p>`;
    const months: { heading: string; posts: Post[] }[] = [];
    for (const p of posts) {
      const heading = monthHeading(p.date);
      const last = months.at(-1);
      if (last?.heading === heading) last.posts.push(p);
      else months.push({ heading, posts: [p] });
    }
    return (
      `<div class="log">\n` +
      months
        .map((m) => `<section class="month"><h2>${esc(m.heading)}</h2>\n<ul class="posts">\n${m.posts.map((p) => entry(p, shown)).join("\n")}\n</ul></section>`)
        .join("\n") +
      `\n</div>`
    );
  };
  const count = (n: number): string => `${String(n)} ${n === 1 ? "post" : "posts"}`;

  const feedFor = (path: string, title: string, posts: readonly Post[]): string =>
    atomFeed({
      self: abs(`${path}feed.xml`),
      page: abs(path),
      title,
      author: config.author,
      posts,
      postUrl: (p) => abs(postPath(p)),
      content: (p) => postContent(p, abs(postPath(p))),
    });

  // Home: the log, then the categories and tags to browse by.
  const chips = (label: string, groups: readonly Group[], path: (s: string) => string, colour: boolean): string =>
    groups.length === 0
      ? ""
      : `<section class="index"><h2>${label}</h2><ul class="groups${colour ? "" : " tags"}">${groups
          .map(
            (g) =>
              `<li><a${colour ? ` class="${catClass(g.slug)}"` : ""} href="${esc(href(path(g.slug)))}">${esc(g.name)}</a> ` +
              `<span class="count">${String(g.posts.length)}<span class="vh"> ${g.posts.length === 1 ? "post" : "posts"}</span></span></li>`,
          )
          .join("")}</ul></section>`;
  const home = theme.list(
    esc(config.title),
    config.description === "" ? "" : `<p class="lede">${esc(config.description)}</p>`,
    log(model.posts) + chips("Categories", model.categories, categoryPath, true) + chips("Tags", model.tags, tagPath, false),
  );
  files.set("index.html", theme.page(frame("", "", []), home, slots));
  files.set("feed.xml", feedFor("", config.title, model.posts));

  // Posts.
  for (const p of model.posts) {
    const path = postPath(p);
    const tags = p.tags.map((t) => `<a class="p-category" href="${esc(href(tagPath(t.slug)))}">${esc(t.name)}</a>`);
    const article =
      `<article class="h-entry">\n<p class="dateline"><time class="dt-published" datetime="${esc(p.date)}">${esc(displayDate(p.date))}</time></p>\n` +
      `<h1 class="p-name">${esc(p.title)}</h1>\n` +
      `<p class="meta">${catLink(p)} ${itemLink(p)} <span class="by">by ${author(p)}</span> <a class="u-url" href="${esc(abs(path))}" hidden>link</a></p>\n` +
      `<div class="e-content">\n${postContent(p, href(path))}\n</div>\n` +
      (tags.length > 0 ? `<p class="post-tags">Tagged ${tags.join(", ")}</p>\n` : "") +
      `</article>`;
    const more = `${share(p)}\n<p class="more">More from <a href="${esc(href(itemPath(p.item)))}">${esc(p.itemName)}</a></p>`;
    files.set(`${path}index.html`, theme.page(frame(p.title, path, [], ["theme/share.js"]), theme.post(article, more, slots), slots));
  }

  // Items, categories, tags.
  for (const it of model.items) {
    const path = itemPath(it.slug);
    const intro =
      `<p class="lede">${count(it.posts.length)} in ` +
      `<a class="${catClass(it.categorySlug)}" href="${esc(href(categoryPath(it.categorySlug)))}">${esc(it.category)}</a>.</p>`;
    files.set(`${path}index.html`, theme.page(frame(it.name, path, []), theme.list(esc(it.name), intro, log(it.posts, { category: false, item: false })), slots));
  }
  const groupPages = (groups: readonly Group[], path: (s: string) => string, kind: string): void => {
    for (const g of groups) {
      const p = path(g.slug);
      const feedTitle = `${config.title}: ${g.name}`;
      // A category page has one way to follow it, on the Follow page (ADR-0018); a tag keeps its feed.
      const intro =
        kind === "category"
          ? `<p class="lede">${count(g.posts.length)}. <a class="follow-one" href="${esc(href(`${followPath}#cat-${g.slug}`))}">Follow ${esc(g.name)}</a></p>`
          : `<p class="lede">${count(g.posts.length)} tagged ${esc(g.name)}.</p>`;
      const heading = kind === "category" ? `<span class="${catClass(g.slug)}">${esc(g.name)}</span>` : esc(g.name);
      files.set(
        `${p}index.html`,
        theme.page(
          frame(g.name, p, [{ title: esc(feedTitle), href: esc(abs(`${p}feed.xml`)) }]),
          theme.list(heading, intro, log(g.posts, { category: kind !== "category", item: true })),
          slots,
        ),
      );
      files.set(`${p}feed.xml`, feedFor(p, feedTitle, g.posts));
    }
  };
  groupPages(model.categories, categoryPath, "category");
  groupPages(model.tags, tagPath, "tag");

  // Follow (ADR-0018): every way in, in plain words, and each category on its own.
  const everything = config.emailLink === null ? "" : emailLink(config.emailLink, abs("feed.xml"));
  const followRows = model.categories
    .map((g) => {
      const feed = `${categoryPath(g.slug)}feed.xml`;
      return (
        `<li id="cat-${esc(g.slug)}"><span class="${catClass(g.slug)}">${esc(g.name)}</span><span class="ways">` +
        (config.emailLink === null
          ? ""
          : `<a class="email-link" href="${esc(emailLink(config.emailLink, abs(feed)))}" aria-label="${esc(`${g.name} by email`)}">By email</a>`) +
        `<a href="${esc(href(feed))}" aria-label="${esc(`${g.name} in a feed reader`)}">Feed</a></span></li>`
      );
    })
    .join("");
  const follow = [
    everything === ""
      ? ""
      : `<section><h2>By email</h2><p>A free service sends each new post to your inbox. You sign up with it, so this site never sees your address.</p>` +
        `<p><a class="button email-all" href="${esc(everything)}">Get every post by email</a></p></section>`,
    `<section><h2>In a feed reader</h2><p>Add this address to your reader:</p><p><code class="feed-url">${esc(abs("feed.xml"))}</code></p></section>`,
    `<section><h2>On Mastodon or Bluesky</h2><p>Search for <strong>${esc(host)}</strong> and follow what comes up.</p></section>`,
    followRows === "" ? "" : `<section><h2>Just one category</h2><ul class="follow-cats">${followRows}</ul></section>`,
  ]
    .filter((x) => x !== "")
    .join("\n");
  files.set(
    `${followPath}index.html`,
    theme.page(frame("Follow", followPath, []), theme.list(`Follow ${esc(config.title)}`, `<p class="lede">Choose how new posts reach you.</p>`, `<div class="sheet">\n${follow}\n</div>`), slots),
  );

  files.set(
    "404.html",
    theme.page(frame("Not found", "404.html", []), theme.list("Not found", `<p>There's no page here. <a href="${esc(href(""))}">Go to the home page</a>.</p>`, ""), slots),
  );
  return files;
}
