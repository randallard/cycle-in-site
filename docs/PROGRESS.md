# Progress & Status

_Last updated: 2026-12-13_

## Status / next

**Status:** the first build works (story W4, merged in PR #1). `pnpm build` turns
`site.yaml` and `posts/` into `dist/`: post, item, category and tag pages, a home page, a 404 page,
and Atom feeds for the site, each category and each tag, in the `plain` theme. Checked by 34 unit
and property tests and 12 browser tests (axe, light and dark), and by eye in Chrome. main's e2e job is red until
branch `e2e-offline` merges: CI's axe run flagged YouTube's own player inside the video iframe,
so the tests now stub YouTube (journal 2026-12-13-4). Nothing is deployed yet: GitHub Pages and the `DEPLOY_PAGES` variable aren't turned on.

**Next:** `e2e-offline` merges itself once its CI is green (main is now protected like
cycle-in's: eight required checks, so auto-merge waits). Then turn on Pages for this repo (Settings → Pages → Source:
GitHub Actions, and the `DEPLOY_PAGES=true` variable), and add a first real post.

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

1. `e2e-offline` merges; turn on Pages; first real post.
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
