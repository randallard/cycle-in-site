# ADR-0016: Post format 2 adds the post's own author
- Status: Accepted
- Date: 2026-12-20
- Deciders: Ryan (story W19, all three choices from a menu, 2026-12-20); drafted by Claude

## Context
Story W19 (cycle-in's `docs/stories.md`), from the phone run's finding 16: when two people share a
site (W18), each post should say who wrote it. Today every page is signed with `site.yaml`'s one
`author`, which defaults to the repo's owner.

ADR-0012 fixed the post format at `format: 1`, and the reader refuses any field it doesn't know. So
adding a field to format 1 would stop every older build with *unknown field `author`*. That includes
copies of the old template that haven't moved to the shared builder (ADR-0015).

## Decision
**`format: 2` is format 1 plus one optional field, `author`:** the name of the person who wrote the
post, as text.
- The build reads both formats. A post without `author` is signed with `site.yaml`'s `author`, as
  today.
- **Where it shows:** the post's byline (*by …*) and its entry in each feed (Atom's `<author>` on the
  entry). Everything else is unchanged.
- **cycle-in writes `format: 2` only when you've given it your name.** With no name set, it writes
  `format: 1` exactly as today, so a site on an older build keeps working.
- **Released as `v1.1.0`, and `v1` moves to it:** reading a new format breaks no site.

## Alternatives considered
- **An optional `author` in format 1:** no new number, but an older build would stop with *unknown
  field*, which doesn't say that the build is old. ADR-0012 already says a change gets a new number.
- **cycle-in always writes an author:** every post would be format 2. Then any site on an older build
  stops at its next post, even though only shared sites need an author.
- **A page per author in the same change:** useful once a site has several authors, but it's a page
  and its links, not the format. It waits for a later story.

## Consequences
- A shared site's posts are signed by whoever wrote them, in the page and in readers' feed apps.
- A format-2 post on a build that hasn't moved to `@v1` stops that build, which names the format. Its
  fix is ADR-0015's move, and only someone who has set their name in cycle-in can hit it.
- cycle-in's Publish step needs your name, kept in your log so every device knows it. That is
  cycle-in's side of W19.
- **Revisit** if a post ever needs more than one author, or a link for its author: that would be a
  list or a record, so a `format: 3`.
