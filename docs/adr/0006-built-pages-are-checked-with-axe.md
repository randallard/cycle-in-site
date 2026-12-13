# ADR-0006: Built pages are checked with axe
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
ADR-1012 offers accessibility lint at project start and strongly suggests it for anything public-facing. This site is nothing but public pages, and there's no JSX, so jsx-a11y doesn't apply.

## Decision
- **axe checks run against the built pages** (Playwright plus `@axe-core/playwright`, as cycle-in does), in light and dark, in CI.
- A violation fails the build.

## Alternatives considered
- **No a11y checks:** cheaper, but the site's whole job is to be read by the public.
- **A one-off manual audit:** catches today's pages, not the next template change.

## Consequences
- Adds Playwright and axe as dev dependencies, and a browser step to CI.
- Post content (a person's own Markdown) can still produce, say, an image with no alt text. The publish step in cycle-in asks for alt text (story W3), and the build warns when it's missing.
