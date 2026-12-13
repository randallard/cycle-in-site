# ADR-0002: No storage: posts are Markdown files in the repo
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
The template's default is browser storage with export/import. This project isn't an app with a user session: it's a build that turns committed files into a static site. cycle-in writes posts into it with prefilled-file links (cycle-in ADR-0035).

## Decision
- **Posts are Markdown files with a front-matter header**, committed to `posts/`, with their images beside them. The repo is the store and git is its history.
- **No database, no browser storage, no server.** The built site is static files on GitHub Pages.

## Alternatives considered
- **Browser storage** (the template's default): there's no in-browser app here to hold it.
- **A headless CMS or database:** a server to run and a credential to hold, for what git already does.

## Consequences
- Every published post is public twice over: on the site and in the repo. That's why images have their location stripped before upload (story W3).
- Removing a post means a commit that deletes it; it stays in git history. Worth saying on the site's own README for forkers.
- **Promotion condition:** if a site ever needs something readers write (comments, sign-ups), that's a service of its own (story W7), not storage in this repo.
