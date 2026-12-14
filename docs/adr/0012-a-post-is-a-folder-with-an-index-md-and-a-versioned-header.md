# ADR-0012: A post is a folder with an `index.md` and a versioned header
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"Yea go"*)
- Deciders: Ryan; proposed by Claude

## Context
Two programs share one file format: cycle-in's Publish step writes posts (story W2) and this repo's
build reads them (story W4). If they disagree, posts break, and people who copy the template keep
their old posts through every later change to the build.

Images (story W3) are uploaded through GitHub's upload page into a folder, and must sit with the
post that uses them.

## Decision
- **One folder per post,** `posts/<YYYY-MM-DD>-<slug>/`, holding `index.md` and the post's images.
  The slug comes from the item's name.
- **`index.md` is a header block between `---` lines, then the notes in Markdown.** The header
  fields:
  - required: `title`, `date` (ISO 8601 with offset), `item` (the item's slug, which groups posts
    onto the item's page), `category` and `format`;
  - optional: `item_name`, `tags` (a list), `video` (a link, embedded at the top), and `images` (a
    list of `file` and `alt`, files in the post's folder).
- **`format: 1`** is this first version. The build reads every version it knows and refuses one it
  doesn't.
- **Every image needs `alt` text,** for the axe checks (ADR-0006). cycle-in's Publish step asks
  for it.
- **A post holds only what was shown in its preview:** nothing private from cycle-in's log, no
  logged minutes and no event ids.
- **The build stops on a post it can't read,** naming the file and the field, rather than skipping
  it quietly.
- **Raw HTML in the notes is shown as text, not run as markup.** The notes are Markdown only.

## Alternatives considered
- **A single file per post** (`posts/2026-12-13-cello-scales.md`) with images in a shared folder:
  simpler to list, but images would lose their post, and GitHub's upload page puts files into one
  folder at a time.
- **JSON instead of a header block:** easy to parse, but unpleasant to read or fix in GitHub's
  editor, where people will touch posts.
- **No version field:** fine until the first change, when old posts become ambiguous.
- **Skipping unreadable posts with a warning:** the site would deploy with a post silently
  missing.
- **Allowing raw HTML:** more freedom in a post, but a pasted embed could run script on the site,
  and nothing unescaped reaching the HTML is one of ADR-0008's tested properties.

## Consequences
- cycle-in's Publish step (W2) writes exactly this, and its tests can check against the same
  examples this repo's tests use.
- Changing the format means a new `format` number, a reader for it, and a new ADR. Old posts never
  need editing.
- A failed build names the bad post, so a typo made in GitHub's editor is found at once, before the
  site changes.
- Embeds beyond the `video` field (a map, a tweet) aren't possible in a post until a later version
  adds a field for them.
