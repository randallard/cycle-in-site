# 2026-12-20 (2): W16, sites get this repo's fixes by themselves

From the phone run (finding 11), now cycle-in's story W16: a site made from this template never gets
its later fixes, because "Use this template" leaves no shared history. Ryan's site missed #11.

Looking at what a copy holds: almost all of it is machinery (the build, tests, CI, Renovate, skills,
this repo's ADRs). Only `site.yaml` and `posts/` are the person's. The build already reads those from
`SITE_CONFIG` and `POSTS_DIR`, and the repo's name and About text from the run it's in, so it can build
anyone's site as it is.

Ryan's choices, from menus: a copy keeps only what's theirs; this repo is an **action** the site calls
to build, with the site's own workflow deploying; sites follow **`@v1`** (an exception to ADR-0003's
SHA pins, for this one action); and this repo moves to **`rk-cycle-in`**, beside cycle-in, with a new
`cycle-in-site-starter` template. Written up as [ADR-0015](../adr/0015-a-site-builds-with-this-repos-action-at-a-major-tag.md).

**Next:** move the repo (asking Ryan at the time), then `action.yml` and its release tag, the starter,
cycle-in's `SITE_TEMPLATE` and O11, and Ryan's site moved over with a guide.
