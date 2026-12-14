# 2026-12-13 (2): ADR-0012 and the W4 build started (paused mid-way)

**ADR-0012** (accepted, Ryan: *"Yea go"*): a post is a folder `posts/<date>-<slug>/` holding
`index.md` (a header with `format: 1`, then Markdown notes) and its images. Alt text is required,
raw HTML is shown as text, and the build stops on an unreadable post.

**Branch `w4-build`, not committed.** Done so far:
- `package.json` (exact pins), `.npmrc` and `pnpm-workspace.yaml` (supply-chain gates, plus the
  same transitive overrides as cycle-in), `.gitignore` for node.
- Dependencies: `markdown-it` 14 (with `html: false`), `yaml` 2 and `water.css` 2 (copied from
  `node_modules` at build time, never a CDN). Dev dependencies: the same as cycle-in's, plus
  `@types/markdown-it`.

**The plan from here:**
- `src/core/` (pure): escape, slug, parsePost (validates ADR-0012), markdown, site model, URLs,
  YouTube embed, Atom feeds, and page rendering with the build-owned slots and microformats
  (ADR-0011).
- `themes/plain/`: layouts plus water.css.
- `src/build.ts` is the shell: `site.yaml` + `posts/` → `dist/`, run with plain `node`, since
  Node 26 strips TypeScript types.
- Tests:
  - vitest properties: each post in exactly its feeds; nothing unescaped; every slot placed.
  - Playwright + axe in light and dark against a built fixture site, served by a small
    `scripts/serve.ts`. The browser's DOMParser checks that the feeds parse.
- The credit links to the cycle-in repo until W9's splash page exists.
- `tsconfig` and `eslint` copied from cycle-in. ESLint bans `node:` imports in `src/core`.

## Next
1. Check `pnpm audit` is clean after the overrides.
2. Write the core, the theme, the shell and the tests above.
3. Check the site in Chrome, then ask Ryan before committing.
