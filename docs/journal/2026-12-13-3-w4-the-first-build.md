# 2026-12-13 (3): W4, the first build

Ryan: *"Alright commit and go"*. The setup and ADR-0012 were committed as `618339f`, and the build
followed on the same branch, `w4-build`.

**What's built:**
- **The pure core** (`src/core/`, no IO; an ESLint rule bans `node:` imports, `process` and
  `fetch` there):
  - `text` (escaping, slugs, dates);
  - `post` (reads and checks ADR-0012's format, naming the file and field);
  - `config` (`site.yaml` with defaults, so an empty one builds);
  - `paths` (ADR-0004's base path);
  - `markdown` (markdown-it with `html: false`);
  - `video` (YouTube links embed through youtube-nocookie; others become links);
  - `site` (groups);
  - `feed` (Atom);
  - `render` (every page and feed, with the build-owned footer and credit, and `h-entry`
    microformats).
- **`themes/plain/`**: water.css, copied from `node_modules` at build time, plus `plain.css`.
  The theme places the slots (ADR-0011).
- **The shell, `src/build.ts`**, run with plain `node` (Node 26 strips types).
  - It reads `site.yaml` and `posts/`, checks that each header image is in its folder, and
    writes `dist/`.
  - It stops with a list of every problem rather than building part of a site.
  - `custom.css` at the repo's root is linked after the theme when it exists.
- **`scripts/serve.ts`**: a small static server that only serves inside the output folder, for
  the browser tests and for local looks.

**Choices made while building:**
- **Two spellings of one category or tag** ("music", "Music") are one group, named as the newest
  post spells it. Each post's own line still shows its own spelling.
- **The item's name** comes from `item_name`, or else from the slug with spaces.
- **The credit links to the cycle-in repo** until W9's splash page exists (`credit_url` changes
  it).
- **The footer tells readers how to follow from Mastodon or Bluesky** (search the site's
  address). This is untried against Bridgy Fed until a copy is live.

**Found by running it:**
- **axe failed on `link-in-text-block`:** water.css doesn't underline links, and colour alone
  isn't enough. `plain.css` underlines links in the content and footer.
- **water.css styles `<time>` like code** (a coloured chip). In Chrome the dates looked like
  badges, so they're plain text now.
- **Checking the checks:** the escaping property was confirmed to fail when one `esc()` is
  removed.

**Tests:**
- 34 unit and property tests, listed in PROGRESS's Provability section.
- 12 Playwright tests (6 checks × light and dark) on a fixture site in `test/fixtures/`. They run
  axe on every kind of page, parse every feed with the browser's DOMParser, and cover the video
  embed, the image with its alt text, raw HTML shown as text, a `javascript:` link not becoming
  a link, the item page and the 404.
- CI gains an `e2e` job (copied from cycle-in's), and `deploy` now needs it.
- `pnpm audit`, the signature check and the licence allowlist all pass locally.

## Next
1. Ryan checks W4; then commit, push and merge.
2. Turn on Pages (Source: GitHub Actions, and the `DEPLOY_PAGES=true` repository variable).
3. The first real post, and a Bridgy Fed check against the live site.
4. cycle-in's side: W1's "Start your public site" and W2's Publish step, which write ADR-0012
   posts.
