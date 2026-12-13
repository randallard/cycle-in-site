# ADR-0008: The site is built by its own small TypeScript build, not a site generator
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
Something has to turn `posts/` into pages and Atom feeds: one feed overall, one per category and one per tag, with microformats on post pages so Bridgy Fed can read them (story W4). A general static site generator would do most of it.

## Decision
- **Our own build:** a pure core (`posts → site model → pages and feeds`) with property tests, and a thin shell that reads `posts/` and writes `dist/`.
- **Dependencies are kept to a Markdown parser** (for post bodies) and a front-matter reader, chosen when W4 is built, each clearing the supply-chain gates (ADR-0003). HTML and Atom are written as escaped templates in our own code.

## Alternatives considered
- **Eleventy:** mature and flexible, but a large dependency tree under the age gate and scans, and feeds and markup come through plugins we don't test.
- **Astro:** the most features (RSS package, image tools), and the most dependencies and framework to learn, for a site that is a list of posts.

## Consequences
- More code to write than configuring a generator: page templates, feed writing, escaping. The property tests are what make that safe: every post appears in exactly its category's and tags' feeds, every page and feed parses, nothing unescaped reaches the HTML.
- Forkers read one small build instead of a framework's docs.
- **Promotion condition:** if the site needs features a generator gives cheaply (image resizing at build time, pagination across many layouts, i18n), weigh a generator again with a new ADR.
