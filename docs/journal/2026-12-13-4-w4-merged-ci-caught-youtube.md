# 2026-12-13 (4) — W4 merged; CI caught the YouTube player

W4 went in as PR #1 (squash, `269319a`). Two things came out of it.

**Auto-merge didn't wait for CI.** `gh pr merge --auto --squash` merged at once, because this
repo has no branch protection and so no required checks: with nothing required, "auto" means
"now". cycle-in's rules make auto-merge wait; this repo needs the same before auto-merge is used
again. Ryan OK'd it, and main now has the same protection as cycle-in: auto-merge allowed;
required checks `detect languages`, `docs hygiene`, `ts fast gates`, `ts supply chain`, `SBOM`,
`OSV scan / osv-scan`, `e2e (playwright + axe)` and `secret scan`, up to date with main; no
review needed; conversations resolved; no force-push or deletion. `e2e-offline` is the first PR
to go through it.

**The axe test failed in CI and not locally.** The video post embeds a `youtube-nocookie.com`
iframe, and axe looks inside iframes. Locally the fixture's video ID showed YouTube's
"unavailable" page and nothing was flagged; on the CI runner the player loaded and axe reported
`aria-prohibited-attr` on YouTube's own `#movie_player`. That is YouTube's markup, not ours, and
it depended on the network.

The fix (branch `e2e-offline`): the e2e tests answer every `youtube-nocookie.com` request with a
small stand-in page. The tests now never touch the network, axe still checks our iframe's
`title`, and it no longer judges a player we can't change. Whether a real post's video plays is
for the by-eye check on the live site.

## Next

- Merge `e2e-offline` once its CI is green; main's e2e job is red until then.
- Then Pages and `DEPLOY_PAGES=true`, and a first real post.
