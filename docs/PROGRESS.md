# Progress & Status

_Last updated: 2026-12-13_

## Status / next

**Status:** scaffolded from the template on 2026-12-13, with its architecture decided (ADR-0001 to
ADR-0010, Accepted). No build code yet. This repo is cycle-in's story W1 (cycle-in ADR-0035):
the template every cycle-in public site is made from.

**Next:** write the first build: posts in `posts/` → pages and
feeds (cycle-in story W4), with its property tests.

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

Nothing is verified yet; there's no code. The planned property tests (ADR-0008): every post
appears in exactly its category's and tags' feeds; every page and feed parses; nothing
unescaped reaches the HTML.

## Worklist

1. Themes: ADR-0011, Accepted (config-chosen themes, fixed slots for banners, ads and the credit).
2. The build: site config, posts → site model → pages and feeds (cycle-in W4).
3. Share links (W5), the email sign-up form (W6), banners and ads (W8), the credit (W9).

## Open questions

- Which Markdown parser and front-matter reader (ADR-0008 picks them when W4 is built).
- The post file format, shared with cycle-in's publish step (W2): front-matter fields and
  folder layout.

---

_History accretes below, oldest first. See [`journal/`](journal/README.md) for the narrative
and [`reviews/`](reviews/README.md) for stance reviews._

- 2026-12-13: created from the template; bootstrap ADRs 0001–0010 written
  ([journal](journal/2026-12-13-bootstrap.md)).
- 2026-12-13: marked as a template on GitHub; ADR-0011 (themes) accepted
  ([journal](journal/2026-12-13-1-themes-adr-proposed.md)).
