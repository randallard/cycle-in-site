# 2026-12-23 (1): Design pass on the published site

A design pass on the site, coordinated with the cycle-in design passes from the other session
(cycle-in's journals 2026-12-22-40 onward). Ryan is deleting his running sites, and no one else uses
the template, so nothing needed migrating. The pass looked at a sample site with six posts (a
picture, a video, three categories, tags, a long post with a list) at 390px and 1280px, in light
and dark.

## What it found
- **It looked like any water.css page:**
  - blue underlined links;
  - the site's name twice at the top of the home page;
  - dates and categories run together with middle dots;
  - nothing tying it to cycle-in.
- **Sharing was longer than most posts:** five links, a Mastodon box with its own button, and an
  Instagram section, all in view. There was no way to copy the link.
- **Following was in four places, each worded differently:**
  - *Feed* in the menu;
  - *feed* after every category and tag;
  - two links on category pages;
  - a footer telling readers to search for the site's address.

## What Ryan chose
All three from a menu: *Like cycle-in*, *One quiet row*, *One Follow page*.

## What was built
- **The look ([ADR-0017](../adr/0017-the-plain-theme-is-cycle-ins-look-in-our-own-stylesheet.md)):**
  - `plain.css` is ours alone, in cycle-in's tokens and look, light and dark.
  - water.css left the dependencies.
  - A category shows as its coloured dot, in alphabetical order as cycle-in gives them.
- **The log:**
  - Lists are grouped under their month, with each post's day in the margin.
  - A list leaves out what its page already says: an item page shows neither category nor item, and
    a category page shows only the item.
  - Tags moved from the lists to the foot of each post (*Tagged cello*).
  - The home page shows categories and tags as chips with counts.
  - The home page's header drops the site's name, because the heading already says it.
  - New `monthHeading` and `dayOfMonth` read the author's own date, with a property tying them to
    `displayDate`.
- **Following ([ADR-0018](../adr/0018-following-is-one-follow-page.md), superseding
  ADR-0014):**
  - `follow/` holds every way to follow: email for the whole site, the feed address, Mastodon and
    Bluesky, and a row per category.
  - The menu says *Follow*, and every footer links to the page.
  - A category page has one *Follow Music* link to its row, which is highlighted when reached.
- **Sharing ([ADR-0019](../adr/0019-one-row-of-share-links-with-copy-link-and-the-rest-under-more.md),
  superseding ADR-0013):**
  - One row: *Share*, then Copy link, Bluesky, Facebook and X, then More….
  - More… holds Threads, Pinterest, Mastodon and Instagram.
  - The script adds Copy link.

## Checks
- tsc and eslint are clean.
- vitest: 56 passed. The email properties were rewritten for the Follow page.
- Playwright: 30 passed, with axe on every kind of page, now including `follow/`. New tests cover
  Copy link and *Follow Music* to its row.
- docs-hygiene: clean.

Ryan checked it on his phone (the sample site on the tailnet) and accepted ADRs 0017–0019, so
ADR-0013 and ADR-0014 are now *Superseded by* 0019 and 0018.

**Next:** merge the PR, then the release (v1.2.0, moving `v1`) as its own step, as in the W19
journal. Starter sites take the new look at their next build after that.

**Later the same day:**
- Merged as #19.
- The action's site check still listed `theme/water.min.css`. It isn't a required check, so #19
  merged with it red. #20 fixed the list, checking `follow/index.html` in its place, and merged green.
- Tagged `v1.2.0` with its release, and `v1` moved to it (`93b6329`).
- The starter's site rebuilt and deployed on it. It now serves `theme/plain.css` and the Follow page.
