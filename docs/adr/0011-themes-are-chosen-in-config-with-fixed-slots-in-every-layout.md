# ADR-0011: Themes are chosen in config, with fixed slots in every layout
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"OK sounds good"*)
- Deciders: Ryan (2026-12-13: *"We'll want to make it easy to apply blog formatting"*, and *"Yes"*
  to a themes ADR with banner, ad and credit slots); proposed by Claude, for Ryan to accept or change

## Context
People who copy this template will want their site to look like theirs. GitHub Pages' native way is
Jekyll themes: name one in `_config.yml` and every page takes its look. ADR-0008 chose our own
build instead of a generator, so that switch has to be ours.

Three things have to survive any change of look:
- **Banners and ad placements** (cycle-in story W8): a theme switch must not drop someone's
  banners or their ad service.
- **The "Made with cycle-in" credit** (story W9): on by default, off by config, never silently
  lost.
- **The microformats** that make posts readable by Bridgy Fed (story W4): a theme that drops them
  makes the site unfollowable from Mastodon and Bluesky without anyone noticing.

## Decision
- **A theme is a folder under `themes/`:** one stylesheet and the page layouts (home, post, item,
  category, tag), written as small TypeScript template functions with escaping. A theme can't
  read files or run anything; it turns the site model into HTML.
- **The site's config names the theme** (`theme: plain`). The template ships `plain` as the
  default.
- **The build owns the slots, not the theme.** Every layout receives the same named slots and must
  place them:
  - `banner-top`, `banner-after-post` and `sidebar`, which take banners and ads (W8);
  - `footer`, which takes the credit (W9) and the subscribe links.
  - The build fills each slot from config. A theme decides where a slot sits and how it looks,
    not whether it's there.
- **The build owns the microformats too:** post markup (`h-entry`, author and date) is placed by
  the build's own helpers, which every layout calls.
- **Small changes need no theme of their own:** every theme reads colours, fonts and width from
  CSS variables, and an optional `custom.css` at the repo's root is loaded after the theme's
  stylesheet.
- **`plain` starts from a classless stylesheet** (one that styles plain HTML with no classes, such
  as Water.css or Pico), copied into the repo under its own licence, not loaded from a CDN. Which
  one is picked when the theme is built.

## Alternatives considered
- **Back to Jekyll and its theme catalogue** (superseding ADR-0008): the catalogue is the draw,
  but GitHub's built-in Jekyll doesn't make per-category and per-tag feeds, so a custom build step
  would be needed anyway, and Jekyll themes know nothing of the slots above.
- **CSS-only themes** (one fixed HTML, swap the stylesheet): the simplest, and the slots could
  never be lost, but layouts couldn't change (a sidebar, a grid home page). `custom.css` gives
  this route to anyone who wants only it.
- **Themes as free-form HTML files with placeholders:** easier to write by hand, but nothing
  checks that a slot or the microformats survive, and escaping becomes each theme author's job.
- **Loading the classless stylesheet from a CDN:** one line, but a third party serving code into
  every copy of the site, against ADR-0003's posture.

## Consequences
- A forker changes the look with one config line, or adds `custom.css` for colours and fonts,
  without touching the build.
- Writing a new theme means writing TypeScript template functions, not plain HTML. That's harder
  for a casual author, and it's what keeps escaping and the slots checked.
- The property tests can check every shipped theme: each layout places every slot that config
  fills, posts carry their microformats, and nothing unescaped reaches the HTML. The axe checks
  (ADR-0006) run against every shipped theme, in light and dark.
- **Promotion condition:** if people want to share themes from outside this repo (a theme
  gallery), revisit how a theme is loaded and checked, with a new ADR.
