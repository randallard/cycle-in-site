# 2026-12-17 (1): title, author and description from the repo

Ryan walked cycle-in's "Start your public site" on his phone (production cycle-in, Chrome on
iOS) and made `RKhetlyr-Quests` from this template, giving it an About text on GitHub ("Stuff
I'm doing to stay limber"). Then cycle-in asked him to edit `site.yaml` for the title and
description, which he felt he'd already given: *"Can it default to that?"*

**Change** (branch `site-defaults-from-repo`, not committed yet, waiting on Ryan's check).
`parseConfig` takes the repo's facts as a third argument (`RepoFacts`: name, About text, owner).
When `site.yaml` leaves a field out, the title is the repo's name as words (`RKhetlyr-Quests` →
"RKhetlyr Quests"), the description is the About text and the author is the owner's login. If the
repo has none of these, the template's own defaults apply as before. The build reads the facts from
the event that started the Actions run (`GITHUB_EVENT_PATH`'s `repository`): no API call and no
token, in line with ADR-0035's no-token stance. A local build has no event and gets the old
defaults. The template's `site.yaml` now has the three lines commented out, so a new copy uses the
repo's own.

**Checked locally:** lint, types, 50 unit tests (4 new, `src/core/config.test.ts`), 26 e2e, docs
hygiene, and a build with a fake event for Ryan's repo (title, meta description and feed author
come out as expected).

**What it doesn't reach:** copies already made, Ryan's included. A copy of a template never gets the
template's later changes, so `RKhetlyr-Quests` keeps the old build and its uncommented `site.yaml`.
For him the site.yaml step still applies. There's no way yet for a copy to take template updates.
That's a gap worth a story.

**Notes from the same phone run, for cycle-in's site steps:** say **Repository** variable (not an
environment variable: the upload step runs outside the `github-pages` environment); `True` is fine,
because GitHub compares strings without case; pasting any page of the repo (e.g. its settings URL) works as
the repo address. Once this lands, cycle-in's "Name your site" step can say the title and
description already come from the repo and `site.yaml` is only for changing them.
