# 2026-12-20 (4): W16, v1 and the starter

#14 (the action) merged after Ryan saw its CI: the `site-action` job installed only the build's
dependencies and built the test site from outside the repo.

- **v1:** `v1.0.0` and `v1` on main (`a8b1c4d`), with the release. A tag rule, *v tags: admins only
  (ADR-0015)*, blocks creating, moving and deleting `v*` tags for anyone but the repo's admins (Ryan),
  so a CI token can't move `v1`.
- **The starter:** `rk-cycle-in/cycle-in-site-starter`, public and a template: `site.yaml`, `posts/`,
  a README, and `.github/workflows/ci.yml` (named as before, so O11's links and Run workflow still
  fit), which builds with `rk-cycle-in/cycle-in-site@v1` and deploys in a separate job that alone has
  Pages rights. GitHub's own actions are pinned by SHA there.
- **Proved end to end:** the starter's own Pages, with `DEPLOY_PAGES`, is live at
  https://rk-cycle-in.github.io/cycle-in-site-starter/, its title from the repo's name and its
  description from the About text. The new repo's first push started no run, so it was started with
  Run workflow, which is O11's step for a new site anyway.

**Next:** cycle-in's `SITE_TEMPLATE` and O11's wording point at the starter; then Ryan's site moves.
