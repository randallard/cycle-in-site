# 2026-12-25 (1): the credit opens cycle-in's about page

The "Made with cycle-in" line at the foot of each page went to cycle-in's repo on GitHub, until it had a page
that says what it is. That page is live now (cycle-in #186, story W9), so `DEFAULT_CREDIT_URL` is
https://rk-cycle-in.github.io/cycle-in/about.html. A site's own `credit_url` still wins, and `credit: false`
still removes the line.

**Passed by Ryan** the same day. **Next:** a release: `v1.2.1`, with `v1` moved to it. Sites get it at their next build.

**Later the same day:** merged as #22, tagged `v1.2.1` with its release, and `v1` moved to it (`2211f15`). The starter's
site was rebuilt by hand, and its credit opens the about page.
