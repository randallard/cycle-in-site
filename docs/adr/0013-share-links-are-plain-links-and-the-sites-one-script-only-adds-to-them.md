# ADR-0013: Share links are plain links, and the site's one script only adds to them
- Status: Superseded by [ADR-0019](0019-one-row-of-share-links-with-copy-link-and-the-rest-under-more.md) (what the script does, and the layout); the rest stands, restated there
- Date: 2026-12-14
- Deciders: Ryan (story W5, "go ahead with the pr and w5"); drafted by Claude; accepted by Ryan 2026-12-14

## Context
Story W5 (cycle-in's `docs/stories.md`) puts share links on every post: Facebook, X, Bluesky,
Threads, Pinterest (with the image) and Mastodon (asking which server), and for Instagram, which has
no share link, the image and a copy-caption button. No credentials and no API.

Until now the site had no JavaScript at all. Each platform except Mastodon takes a plain link that
opens its own post box already filled in. Mastodon's is `https://<server>/share?text=…`, so the
server has to be asked for and put in the address, which a plain HTML form can't do; and copying to
the clipboard takes script.

## Decision
- **Every share link is a plain `<a>`,** built in the pure core (`src/core/share.ts`) from the
  post's title, address and first image, opening in a new tab with `rel="noopener noreferrer"`.
  Bluesky's text is fitted to its 300 graphemes by shortening the title, never the link.
- **One small first-party script, only on post pages,** `theme/share.js`, loaded as a module from
  a file (no inline script, so a strict CSP stays possible), with no third-party code. It does two
  things: it shows the Mastodon server box and opens that server's share page (remembering the
  server in the browser's local storage), and it shows **Copy caption**. Both start `hidden`, so
  without script the page shows neither, and everything else still works: every link, the
  Instagram caption to select by hand, and the image to save.
- **The script is TypeScript under the same checks as the rest** (`src/browser/share.ts`). The
  build strips its types with Node's `stripTypeScriptTypes` and serves the core module it imports
  beside it (`share-core.js`), so the Mastodon server check is the tested core function, not a copy.
- **The escaping property allows exactly this script:** every page is still checked for any
  `<script`; the site's own module tag is the one exception, once, on post pages only.

## Alternatives considered
- **No script:** Mastodon would get a fixed server (say mastodon.social) or no link, and Instagram
  no copy button. The story asks for both.
- **A third-party share proxy for Mastodon** (such as toot.kytta.dev): no script of ours, but a
  third party in every Mastodon share, and a dependency that can go away.
- **A bundler for the script:** more tooling for one small file; type stripping is enough while the
  script has no dependencies.

## Consequences
- The site now ships script. A theme must place `Frame.scripts` (tested for every theme).
- `stripTypeScriptTypes` is still marked experimental in Node 26 and prints a warning in the build.
  If it changes, the build's `browserModule` is the one place to change.
- Platforms change their share addresses (Threads moved to threads.com in 2025). The addresses
  live in one function, `shareLinks`.
