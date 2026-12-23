# ADR-0018: Following is one Follow page
- Status: Accepted
- Date: 2026-12-23
- Deciders: Ryan (design pass, 2026-12-23: *"One Follow page"* from a menu); drafted by Claude; accepted by Ryan 2026-12-23
- Supersedes: [ADR-0014](0014-email-by-category-starts-as-a-link-to-a-readers-feed-to-email-service.md)
  (where the email links are; the rest of it is restated here unchanged)

## Context
ADR-0014 put the ways to follow the site wherever they came up:
- each category page had *Follow just this category (Atom feed), or get it by email*;
- the home page had a *feed* link after every category and every tag;
- the top menu had *Feed*;
- the footer read *Follow this site: Atom feed, by email, or from Mastodon or Bluesky, search for
  ⟨address⟩*.

In the design pass this was the busiest part of every page. Yet a reader who wanted to follow still
had nowhere that said what each choice means.

## Decision
**One page, `follow/`, holds every way to follow the site, in plain words.**
- **By email:** *Get every post by email*, for the whole site. A line says that the service holds
  the reader's address and the site never sees it.
- **In a feed reader:** the site feed's address, to paste.
- **On Mastodon or Bluesky:** the address to search for.
- **Just one category:** a row per category, with *By email* and *Feed*. Each row has an id,
  `cat-<slug>`.

**Where the Follow page is linked from:**
- The top menu, which says *Follow*.
- The footer on every page: *Follow this site: new posts by email, in a feed reader, or on Mastodon
  and Bluesky*.
- Each category page, with one *Follow ⟨category⟩* link to its own row.

**What goes from the pages:**
- The *feed* links after each category and tag on the home page.
- *Feed* in the menu.
- Tag pages' *Follow just this tag*.

Every feed still exists and is still announced in the page's `<link rel="alternate">`, tags'
included, so feed readers that discover feeds find them.

**Unchanged from ADR-0014:**
- The service is `site.yaml`'s `email_link` (https, `{feed}` exactly once), defaulting to
  FeedRabbit. `email_link: false` removes every email link, and the Follow page's email section with
  them.
- No form, no script and no subscriber list on the site.
- Tags stay feeds-only.
- Buttondown and W7 come later, as their own decisions.

## Alternatives considered
- **Tidy the links where they are:** fewer clicks to the email link from a category page. But four
  places still say four slightly different things.
- **A Follow section in the footer of every page:** everything in one place, repeated on every page,
  under every post.

## Consequences
- Reaching a category's email link from its page takes two taps, through *Follow Music* to the
  Music row, which is highlighted when it's reached.
- The tests move with the links. A property test checks:
  - the Follow page has exactly one email link per category, for exactly its feed;
  - no other page has a category email link;
  - every category page links to its own row;
  - every page links to the Follow page.
