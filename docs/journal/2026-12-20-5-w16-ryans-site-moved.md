# 2026-12-20 (5): W16, Ryan's site moved over

`randallard/RKhetlyr-Quests` #1, merged by Ryan's word: one commit keeping `site.yaml` and `posts/`
(*Take Beatrice around the property* and its two photos), with the starter's `ci.yml` and README, and
the old template's 126 other files removed (they stay in its history). Made through GitHub's API as a
tree of just those files, so nothing was pushed from a local copy.

Its first build on `@v1` built and deployed. The site, the post, both photos and the theme load, and
the title is unchanged. Its `DEPLOY_PAGES` is `True`; GitHub's comparison ignores case, so it deploys.

The repo's `main` had no branch protection, so the PR, which runs no checks (the workflow runs on
pushes to `main`), could merge.

**W16 is done** once cycle-in's O11 change (#150) is live. **Next**, when it's wanted: a guide for
anyone else's older site, and Renovate (or nothing) for the starter's SHA-pinned actions in copies.
