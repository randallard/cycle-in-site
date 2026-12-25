# Progress & Status

_Last updated: 2026-12-25_

## Status / next

**2026-12-25: "Made with cycle-in" opens cycle-in's new about page** ([journal](journal/2026-12-25-1-the-credit-opens-the-about-page.md)), merged (#22) and **released as `v1.2.1`** with `v1` moved to it. The starter's site is rebuilt on it; other sites get it at their next build.

**2026-12-20: W16, sites get this repo's fixes by themselves** ([ADR-0015](adr/0015-a-site-builds-with-this-repos-action-at-a-major-tag.md), Accepted; [journal](journal/2026-12-20-2-w16-shared-builder.md)). This repo becomes the builder, an action sites use at `@v1`, and moves to `rk-cycle-in`, with a small starter template for new sites. **Moved** to `rk-cycle-in` the same day. **`action.yml` merged** (#14, [journal](journal/2026-12-20-3-w16-the-action.md)); **`v1` released and protected**, and **the starter** is live at `rk-cycle-in/cycle-in-site-starter` ([journal](journal/2026-12-20-4-w16-v1-and-the-starter.md)). cycle-in's O11 points at the starter (cycle-in #150), and **Ryan's site moved over** and builds on `@v1` ([journal](journal/2026-12-20-5-w16-ryans-site-moved.md)). **Next, when wanted:** a guide for anyone else's older site.
- **W19, a post's own author** (2026-12-20, [ADR-0016](adr/0016-post-format-2-adds-the-posts-own-author.md), [journal](journal/2026-12-20-6-w19-post-author.md)): `format: 2` adds an optional `author`, shown in the byline and feed entries. Merged (#17) and **released as `v1.1.0`**, with `v1` moved to it; the starter's site rebuilt on it. cycle-in writes the author from its #153.

**Standards:** last compliance review 2026-12-16: mostly compliant, 4 gaps (ADRs 1026–1035 not copied in; no stance review yet; no `.env.example`; PROGRESS date line) ([note](compliance/2026-12-16.md))

**2026-12-18 (1): a Run workflow button, so a new site can go live without a commit** ([journal](journal/2026-12-18-1-a-new-site-needs-a-second-build.md)), same branch `site-defaults-from-repo`, in its PR with auto-merge. **Next:** one real site made from the template, start to finish.

**2026-12-17 (1): title, author and description default to the repo's** ([journal](journal/2026-12-17-1-title-and-description-from-the-repo.md)), on `site-defaults-from-repo`. The build reads the repo's name, About text and owner from the Actions event; `site.yaml` overrides them. Existing copies don't get it: a template copy never takes later template changes. **Next:** a story for copies taking template updates; cycle-in's "Name your site" step wording to match.

**Status:** the first build works and is live at https://randallard.github.io/cycle-in-site/
(story W4, PRs #1 and #2). `pnpm build` turns `site.yaml` and `posts/` into `dist/`: post, item,
category and tag pages, a home page, a 404 page, and Atom feeds for the site, each category and
each tag, in the `plain` theme. Checked by 34 unit and property tests and 12 browser tests (axe,
light and dark; YouTube is answered by a stand-in page, so the tests never touch the network), and
by eye in Chrome. main is protected like cycle-in's: eight required checks, so auto-merge waits for
CI. Pages is on (source: GitHub Actions; `DEPLOY_PAGES=true`), and every push to main deploys. The
live site shows the template's defaults and no posts yet.

**2026-12-16: linking to research** ([journal](journal/2026-12-16-1-linking-to-research.md)): the README's new "Linking to research" section says how a post and a [research-kit](https://github.com/randallard/research-kit) research site link both ways (by hand for now), and points to research-kit's walkthrough for how cycle-in, this site and research sites fit.

**2026-12-14: W5 built, share links on every post** (#5, ADR-0013 accepted by Ryan 2026-12-14):
Facebook, X, Bluesky, Threads and Pinterest (with the image) as plain links; a Mastodon server box
and Instagram's caption with Copy, added by the site's one small script, `theme/share.js`. Without
script, every link and the caption still work.

**2026-12-14: W6's first step built, email by category as a link** (on `w6-email-by-category`,
ADR-0014 accepted by Ryan 2026-12-14, [journal](journal/2026-12-14-2-w6-email-by-category-as-a-link.md)). Buttondown
would cost $18 a month for tags and RSS-to-email, so Ryan chose no sending service first: each
category page has "get it by email", and the footer has "by email" for the whole site, linking to
Feedrabbit with the feed filled in. `email_link` in `site.yaml` picks another service or turns it
off. 46 unit and 26 browser tests.

**Next:** a first real post, in Ryan's own copy made with "Use this template" (decided
2026-12-14: this repo stays the clean template), and a check that Mastodon and Bluesky can follow
the site through Bridgy Fed. A Buttondown or home-service (W7) sign-up form, if Ryan wants a list
of his own.

## Architecture

A static site from Markdown posts, built by our own small TypeScript build and served by GitHub
Pages.

- Rigor tier: provable-lite, TypeScript, no Rust core: [ADR-0001](adr/0001-typescript-at-provable-lite-with-no-rust-core.md), [ADR-0005](adr/0005-no-wasm-core.md)
- Storage: none, posts are Markdown files in the repo: [ADR-0002](adr/0002-no-storage-posts-are-markdown-files-in-the-repo.md)
- Supply chain: the template's, unchanged: [ADR-0003](adr/0003-supply-chain-posture-is-the-templates.md)
- Hosting: GitHub Pages, with the base path from the repo's name: [ADR-0004](adr/0004-hosted-on-github-pages-with-the-base-path-from-the-repo-name.md)
- Accessibility: axe on built pages: [ADR-0006](adr/0006-built-pages-are-checked-with-axe.md); no `any` registry: [ADR-0007](adr/0007-no-any-registry.md)
- The build: our own, not a generator: [ADR-0008](adr/0008-the-site-is-built-by-its-own-small-typescript-build.md)
- No HTTP API: [ADR-0009](adr/0009-no-http-api.md); licence MIT OR Apache-2.0: [ADR-0010](adr/0010-licensed-mit-or-apache-2.md)

## Provability

Property tests over random posts (`src/core/render.test.ts`): every post is in exactly the feeds of
its category, its tags and the site; an item's page lists exactly its posts, newest first; nothing
unescaped from a post or the config reaches any page or feed (checked to fail when escaping is
removed); the footer and credit are on every page, and the credit goes when `credit: false`; every
theme places every slot in order. `esc` and `slugify` have their own properties. The browser tests
parse every feed as XML and run axe on every kind of page.

## Worklist

1. Decide where Ryan's own site lives (this repo or a copy); first real post; Bridgy Fed check.
2. Share links (W5), the email sign-up form (W6), banners and ads (W8), the credit (W9).

## Open questions

- Bridgy Fed hasn't been tried against a live copy yet: the post markup is microformats2
  (`h-entry`), and the footer tells readers to search for the site's address.
- Images inside a post's Markdown (`![alt](file)`) aren't checked for alt text; images in the header
  are.

---

_History accretes below, oldest first. See [`journal/`](journal/README.md) for the narrative
and [`reviews/`](reviews/README.md) for stance reviews._

- 2026-12-13: created from the template; bootstrap ADRs 0001–0010 written
  ([journal](journal/2026-12-13-bootstrap.md)).
- 2026-12-13: marked as a template on GitHub; ADR-0011 (themes) accepted
  ([journal](journal/2026-12-13-1-themes-adr-proposed.md)).
- 2026-12-13: ADR-0012 (post format) and the W4 build ([journal](journal/2026-12-13-3-w4-the-first-build.md)).
- 2026-12-13: W4 merged (#1); e2e stubs YouTube after CI's axe run flagged its player ([journal](journal/2026-12-13-4-w4-merged-ci-caught-youtube.md)).
- 2026-12-13: Pages on; the site is live ([journal](journal/2026-12-13-5-pages-on.md)).
- 2026-12-14: W5, share links on every post; ADR-0013 (the site's one script) ([journal](journal/2026-12-14-1-w5-share-links.md)).
- 2026-12-14: W6's first step, email by category as a link to a feed-to-email service; ADR-0014 ([journal](journal/2026-12-14-2-w6-email-by-category-as-a-link.md)).
- 2026-12-23: design pass: cycle-in's look without water.css, posts as a dated log, one Follow page, one share row; ADRs 0017–0019 accepted. Merged (#19, with #20 fixing the site check), **released as `v1.2.0`** with `v1` moved; the starter's site rebuilt on it ([journal](journal/2026-12-23-1-design-pass.md)).
