# 2026-12-13 (1): themes ADR proposed

The bootstrap (`c1b9dd8`) is pushed, and the repo is marked as a template on GitHub
(`gh repo edit --template`), so it shows **Use this template**.

Ryan then asked how to make blog formatting easy to apply on GitHub Pages. Pages' native answer is
Jekyll themes; ADR-0008 chose our own build, so **[ADR-0011](../adr/0011-themes-are-chosen-in-config-with-fixed-slots-in-every-layout.md)**
(Proposed) gives it the same idea:
- A theme folder is picked by one config line, with CSS-variable overrides in `custom.css`.
- The default `plain` theme starts from a classless stylesheet kept in the repo.

The same conversation added two stories in cycle-in that shape the theme design:
- **W8:** banners, then an optional ad service.
- **W9:** a "Made with cycle-in" credit linking to a splash page.

Because of them, the ADR's centre is that **the build owns the slots**: banner, ad, credit and
footer slots, and the post microformats. A theme places them but can't drop them, and the
property tests and axe checks run over every shipped theme.

## Next
1. Ryan accepts or changes ADR-0011.
2. The build (cycle-in's W4), with `plain` as the first theme.

**Later the same day:** Ryan accepted ADR-0011 (*"OK sounds good"*).
