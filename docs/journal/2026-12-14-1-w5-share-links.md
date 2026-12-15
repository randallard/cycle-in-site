# 2026-12-14 (1): W5, share links on every post

Ryan: *"Go ahead with the pr and w5"*, after cycle-in's W2 and W3 (posts and photos from cycle-in).
Worked from a new checkout at `~/Development/cycle-in-site`; no compliance review first (Ryan's
call). `gr create` for a home copy couldn't reach the server it creates repos on (`acer-lan`,
`acer-ts`), so this repo is on GitHub only for now.

**Built** (ADR-0013, Proposed):
- `src/core/share.ts`, pure: `shareLinks` (Facebook `sharer.php?u=`, X `x.com/intent/post`,
  Bluesky `bsky.app/intent/compose?text=`, Threads `threads.com/intent/post`, and Pinterest
  `pin/create/button` with `media` when the post has an image), `fitText` for Bluesky's 300
  graphemes (the title is shortened, the link never), `mastodonServer` (a name, an address or a
  handle in; a host name or null out), `mastodonUrl`, and `instagramCaption` (title, tags as
  hashtags, the address last). Formats checked against Threads' and Bluesky's docs today.
- A "Share this post" section on every post page, before "More from".
- `src/browser/share.ts`, the site's first script, a module loaded only on post pages: it shows the
  Mastodon box (remembering the server) and Copy caption. The build strips its types with Node's
  `stripTypeScriptTypes` and serves `share-core.js` beside it.
- `Frame.scripts`, placed by every theme (tested).

**Tests.** 5 new unit and property tests (39 in all): links are https, carry the title and address
intact, Pinterest only with an image; Bluesky text fits and ends with the link; the server parser
finds the host in every form and lets nothing but `[a-z0-9.-]` through. The escaping property now
allows exactly the site's own module tag, once, on post pages. Mutation: dropping `esc` on the
Mastodon text fails it. 5 new browser tests (22 in all, light and dark): the links, no Pinterest
without an image, Mastodon refusing a bad server, sharing to the server's page and remembering it,
Instagram's image and Copy caption (with axe), and the page without script.

**Found on the way.** The local test server served `.js` as `application/octet-stream`, which
browsers refuse for modules; it now knows `.js` (Pages already does). In light mode water.css's
grey `<details>` made the link blue fail contrast (4.34:1); links in the Instagram panel take the
text colour, underlined.

**Next.** A first real post in Ryan's own copy of the template, then W6 (email by category).
