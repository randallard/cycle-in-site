# ADR-0015: A site builds with this repo's action at a major tag, and holds only its own content
- Status: Accepted
- Date: 2026-12-20
- Deciders: Ryan (story W16, all three choices from a menu, 2026-12-20); drafted by Claude

## Context
Story W16 (cycle-in's `docs/stories.md`), from the phone run's finding 11: a site made with "Use this
template" is a copy with no shared history, so none of this repo's later fixes reach it. Ryan's own
site never got #11 (the title and description from the repo).

Almost all of a copy is this repo's machinery: the build, its tests, CI, Renovate, Claude's skills, and
this repo's own ADRs and docs. Only `site.yaml` and `posts/` are the person's. The build already takes
those as `SITE_CONFIG` and `POSTS_DIR`, and the repo's name, owner and About text from the GitHub run it
is in (`GITHUB_REPOSITORY`, `GITHUB_EVENT_PATH`), so it can build any repo's site.

Of four ways (W16), Ryan chose that a copy keeps only what's theirs. Then, on 2026-12-20:
- **Shape:** an action that builds, with the site's own workflow deploying, rather than one shared
  workflow that does both. A composite action runs from its own checkout (`github.action_path`), so
  the site gets the builder at exactly the version it named.
- **Versions:** a moving major tag, `@v1`, rather than an exact SHA that Renovate updates in each site.
- **Home:** this repo moves to the `rk-cycle-in` organization, beside cycle-in, with a new small
  template there for new sites.

## Decision
- **This repo is the builder.** An `action.yml` at its root builds the calling repo's `site.yaml` and
  `posts/` into a folder, with this repo's code at the tag the site named. Its own development (tests,
  CI, ADRs, docs) stays here and never goes into a site.
- **A site holds only what's theirs:** `site.yaml`, `posts/`, a README, and one workflow. The workflow
  checks the site out, builds it with `rk-cycle-in/cycle-in-site@v1`, and deploys to Pages.
- **Only the deploy can publish.** The build job has `contents: read` and nothing else. Pages rights
  (`pages: write`, `id-token: write`) belong to a separate deploy job, made of GitHub's own Pages
  actions, which never runs this repo's code.
- **Sites follow a major tag.** `v1` moves with each release that can't break a site. A change that
  could, gets `v2`, and a site moves to it only when its workflow says so. **This is an exception to
  ADR-0003** (the template's posture: actions pinned by SHA) for the one action a site exists to run.
  Inside this repo, and in the site's workflow for every other action, pins stay by SHA.
- **New sites start from `rk-cycle-in/cycle-in-site-starter`,** a template holding just those files.
  cycle-in's `SITE_TEMPLATE` and O11 point at it.
- **This repo moves to `rk-cycle-in`.** GitHub redirects the old address, but the starter and every
  site name the new one.
- **Sites made before this move over once:** everything but `site.yaml` and `posts/` is replaced by the
  starter's files. There's a guide for it, and Ryan's site is the first.

## Consequences
- A fix here reaches every site on `v1` at its next build, with nothing for anyone to do.
- Whoever can move the `v1` tag can change what every site's pages contain. Because the build has no
  Pages rights, it can't deploy on its own, but what it builds is what gets deployed. The tag is
  protected, and only moved by a release from `main` after CI passes.
- A site's workflow and its Pages actions are pinned by SHA in the starter, and nothing updates them in
  the copy. They're GitHub's own and change rarely. A needed change there is a one-time step, like this
  move.
- A new site is short and easy to read: no build code, no tests, nothing to keep up to date.
- The template stance review (template-propagation) should know about the exception to ADR-0003.
