// The default theme (ADR-0011): water.css, a classless stylesheet, kept in node_modules and copied
// into the site at build time (never loaded from a CDN), plus a few lines of our own.
import type { Frame, Slots, Theme } from "../../src/core/theme.ts";

const slot = (cls: string, html: string, tag = "div"): string => (html === "" ? "" : `<${tag} class="${cls}">${html}</${tag}>`);

export const plain: Theme = {
  name: "plain",
  stylesheets: [
    { from: "node_modules/water.css/out/water.min.css", as: "water.min.css" },
    { from: "themes/plain/plain.css", as: "plain.css" },
  ],
  page(f: Frame, main: string, s: Slots): string {
    return `<!doctype html>
<html lang="${f.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${f.title}</title>
<meta name="description" content="${f.description}">
<link rel="canonical" href="${f.canonical}">
${f.feeds.map((x) => `<link rel="alternate" type="application/atom+xml" title="${x.title}" href="${x.href}">`).join("\n")}
${f.stylesheets.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}
${f.scripts.map((h) => `<script type="module" src="${h}"></script>`).join("\n")}
</head>
<body>
<header>
<p class="site-title"><a href="${f.home}">${f.siteTitle}</a></p>
<nav aria-label="Site">${f.nav.join(" · ")}</nav>
</header>
${slot("slot-banner-top", s.bannerTop)}
<div class="layout">
<main>
${main}
</main>
${slot("slot-sidebar", s.sidebar, "aside")}
</div>
<footer>
${s.footer}
</footer>
</body>
</html>
`;
  },
  post(article: string, more: string, s: Slots): string {
    return `${article}\n${slot("slot-banner-after-post", s.bannerAfterPost)}\n${more}`;
  },
  list(heading: string, intro: string, body: string): string {
    return `<h1>${heading}</h1>\n${intro}\n${body}`;
  },
};
