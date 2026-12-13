# ADR-0004: Hosted on GitHub Pages, with the base path taken from the repo's name
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
The site is static, and cycle-in ADR-0035 puts it on GitHub Pages, deployed by GitHub Actions. GitHub serves a project site under `/<repo-name>/`, so asset and link paths must carry that base or every one 404s. This repo is a template: every person's copy has its own name, and some will use a user site (`<user>.github.io`) or a custom domain, served at the root.

## Decision
- **GitHub Pages, deployed by the template's `deploy` job** (Source: GitHub Actions).
- **The base path is never hard-coded.** The build reads it from the site's config if set, and otherwise derives it from `GITHUB_REPOSITORY` (`/<repo-name>/`, or `/` for a `<user>.github.io` repo). Feeds carry absolute URLs built the same way.

## Alternatives considered
- **A hard-coded base:** works for this repo and breaks every copy.
- **Another host (Netlify, Cloudflare Pages):** fine hosts, but one more account for every forker, when Pages comes with the repo.

## Consequences
- A copy works after "Use this template" and turning on Pages, with no edits.
- A custom domain is a config entry (`base: /` and the domain), documented in the README.
