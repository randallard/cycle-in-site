// The site model and a theme in, every page and feed out, as `path → text` (paths relative to the
// output folder). The build owns the post markup and the slots (ADR-0011); the theme places them.
import { emailLink } from "./email.ts";
import { atomFeed } from "./feed.ts";
import { renderMarkdown } from "./markdown.ts";
import type { Post } from "./post.ts";
import type { Group, SiteModel } from "./site.ts";
import { displayDate, esc } from "./text.ts";
import type { Frame, Slots, Theme } from "./theme.ts";
import { videoHtml } from "./video.ts";
import { instagramCaption, mastodonText, shareLinks } from "./share.ts";

export const postPath = (p: Post): string => `posts/${p.dir}/`;
export const itemPath = (slug: string): string => `items/${slug}/`;
export const categoryPath = (slug: string): string => `categories/${slug}/`;
export const tagPath = (slug: string): string => `tags/${slug}/`;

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

  const footer = [
    `<p class="follow">Follow this site: <a href="${esc(href("feed.xml"))}">Atom feed</a>, ` +
      (config.emailLink === null ? "" : `<a href="${esc(emailLink(config.emailLink, abs("feed.xml")))}">by email</a>, `) +
      `or from Mastodon or Bluesky, search for <strong>${esc(paths.origin.replace(/^https?:\/\//, ""))}</strong>.</p>`,
    config.credit ? `<p class="credit">Made with <a href="${esc(config.creditUrl)}">cycle-in</a></p>` : "",
  ]
    .filter((s) => s !== "")
    .join("\n");
  const slots: Slots = { bannerTop: "", bannerAfterPost: "", sidebar: "", footer };

  const siteFeed = { title: esc(config.title), href: esc(abs("feed.xml")) };
  const stylesheets = [...theme.stylesheets.map((s) => `theme/${s.as}`), ...(customCss ? ["theme/custom.css"] : [])].map((s) => esc(href(s)));

  const frame = (title: string, path: string, feeds: Frame["feeds"], scripts: readonly string[] = []): Frame => ({
    lang: esc(config.lang),
    title: title === "" ? esc(config.title) : `${esc(title)} · ${esc(config.title)}`,
    siteTitle: esc(config.title),
    description: esc(config.description),
    home: esc(href("")),
    canonical: esc(abs(path)),
    stylesheets,
    feeds: [siteFeed, ...feeds],
    nav: [`<a href="${esc(href(""))}">Home</a>`, `<a href="${esc(href("feed.xml"))}">Feed</a>`],
    scripts: scripts.map((s) => esc(href(s))),
  });

  // Story W5 (ADR-0013): share links, a Mastodon box the script shows, and Instagram's caption.
  const share = (p: Post): string => {
    const url = abs(postPath(p));
    const first = p.images[0];
    const image = first !== undefined ? url + first.file : undefined;
    const input = { title: p.title, url, image, tags: p.tags };
    const links = shareLinks(input)
      .map((l) => `<li><a class="share-${l.id}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`)
      .join("");
    return `<section class="share" aria-labelledby="share-heading">
<h2 id="share-heading">Share this post</h2>
<ul class="share-links">${links}</ul>
<form class="share-mastodon" data-text="${esc(mastodonText(input))}" hidden>
<label>Mastodon server <input name="server" type="text" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="mastodon.social"></label>
<button type="submit">Share on Mastodon</button>
<span class="share-error" role="alert"></span>
</form>
<details class="share-instagram">
<summary>Instagram</summary>
<p>Instagram has no share link: post from the app with ${image !== undefined ? "this image and " : ""}this caption.</p>
${first !== undefined && image !== undefined ? `<p><a href="${esc(href(postPath(p)) + first.file)}" download>Save the image</a></p>\n` : ""}<label>Caption <textarea readonly rows="5">${esc(instagramCaption(input))}</textarea></label>
<button type="button" class="share-copy" hidden>Copy caption</button>
</details>
</section>`;
  };

  const meta = (p: Post): string => {
    const tags = p.tags.map((t) => `<a class="p-category" href="${esc(href(tagPath(t.slug)))}">${esc(t.name)}</a>`);
    return [
      `<time class="dt-published" datetime="${esc(p.date)}">${esc(displayDate(p.date))}</time>`,
      `<a class="p-category" href="${esc(href(categoryPath(p.categorySlug)))}">${esc(p.category)}</a>`,
      `<a href="${esc(href(itemPath(p.item)))}">${esc(p.itemName)}</a>`,
      ...(tags.length > 0 ? [`tags: ${tags.join(", ")}`] : []),
    ].join(" · ");
  };

  const author = (p: Post): string => `<span class="p-author h-card">${esc(p.author ?? config.author)}</span>`;

  const card = (p: Post): string =>
    `<li class="h-entry"><a class="p-name u-url" href="${esc(href(postPath(p)))}">${esc(p.title)}</a>` +
    `<br><small>${meta(p)}</small></li>`;

  const cards = (posts: readonly Post[]): string =>
    posts.length === 0 ? "<p>No posts yet.</p>" : `<ul class="posts">\n${posts.map(card).join("\n")}\n</ul>`;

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

  // Home.
  const groupLinks = (label: string, groups: readonly Group[], path: (s: string) => string): string =>
    groups.length === 0
      ? ""
      : `<section><h2>${label}</h2><ul class="groups">${groups
          .map(
            (g) =>
              `<li><a href="${esc(href(path(g.slug)))}">${esc(g.name)}</a> (${String(g.posts.length)}) ` +
              `<a href="${esc(href(`${path(g.slug)}feed.xml`))}" aria-label="${esc(`${g.name} feed`)}">feed</a></li>`,
          )
          .join("")}</ul></section>`;
  const home = theme.list(
    esc(config.title),
    `<p>${esc(config.description)}</p>`,
    `<section><h2>Latest posts</h2>${cards(model.posts)}</section>` +
      groupLinks("Categories", model.categories, categoryPath) +
      groupLinks("Tags", model.tags, tagPath),
  );
  files.set("index.html", theme.page(frame("", "", []), home, slots));
  files.set("feed.xml", feedFor("", config.title, model.posts));

  // Posts.
  for (const p of model.posts) {
    const path = postPath(p);
    const article =
      `<article class="h-entry">\n<h1 class="p-name">${esc(p.title)}</h1>\n` +
      `<p class="meta">${meta(p)} · by ${author(p)} <a class="u-url" href="${esc(abs(path))}" hidden>link</a></p>\n` +
      `<div class="e-content">\n${postContent(p, href(path))}\n</div>\n</article>`;
    const more = `${share(p)}\n<p class="more">More from <a href="${esc(href(itemPath(p.item)))}">${esc(p.itemName)}</a></p>`;
    files.set(`${path}index.html`, theme.page(frame(p.title, path, [], ["theme/share.js"]), theme.post(article, more, slots), slots));
  }

  // Items, categories, tags.
  for (const it of model.items) {
    const path = itemPath(it.slug);
    const intro =
      `<p>${String(it.posts.length)} ${it.posts.length === 1 ? "post" : "posts"} in ` +
      `<a href="${esc(href(categoryPath(it.categorySlug)))}">${esc(it.category)}</a>.</p>`;
    files.set(`${path}index.html`, theme.page(frame(it.name, path, []), theme.list(esc(it.name), intro, cards(it.posts)), slots));
  }
  const groupPages = (groups: readonly Group[], path: (s: string) => string, kind: string): void => {
    for (const g of groups) {
      const p = path(g.slug);
      const feedTitle = `${config.title}: ${g.name}`;
      const intro =
        `<p>${String(g.posts.length)} ${g.posts.length === 1 ? "post" : "posts"} in this ${kind}. ` +
        `<a href="${esc(href(`${p}feed.xml`))}">Follow just this ${kind}</a> (Atom feed)` +
        (kind === "category" && config.emailLink !== null
          ? `, or <a class="email-link" href="${esc(emailLink(config.emailLink, abs(`${p}feed.xml`)))}">get it by email</a>.</p>`
          : ".</p>");
      files.set(
        `${p}index.html`,
        theme.page(frame(g.name, p, [{ title: esc(feedTitle), href: esc(abs(`${p}feed.xml`)) }]), theme.list(esc(g.name), intro, cards(g.posts)), slots),
      );
      files.set(`${p}feed.xml`, feedFor(p, feedTitle, g.posts));
    }
  };
  groupPages(model.categories, categoryPath, "category");
  groupPages(model.tags, tagPath, "tag");

  files.set(
    "404.html",
    theme.page(frame("Not found", "404.html", []), theme.list("Not found", `<p>There's no page here. <a href="${esc(href(""))}">Go to the home page</a>.</p>`, ""), slots),
  );
  return files;
}
