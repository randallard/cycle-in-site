# 2026-12-14 (2): W6's first step, email by category as a link

## What W6 would cost on Buttondown
W6's "before building" check, from Buttondown's pricing page and docs (read 2026-12-14):
- Free covers 100 subscribers.
- Tags and RSS-to-email are each a $9-a-month add-on, so W6's design (a tag per category, an RSS
  automation per category feed) costs $18 a month from the first subscriber.
- The RSS-to-email docs describe no per-feed tag filter, so even the paid version isn't
  confirmed to work by category.

Ryan chose "no service first": links to a reader-side feed-to-email service (ADR-0014, Proposed).

## Choosing the service
- **Feedrabbit** has a GET form at `/subscriptions/new` with a `url` field, and
  `/subscriptions/new?url=<feed>` comes back with the feed filled in, then asks the reader to sign
  up. Free for 10 subscriptions a reader. Chosen as the default.
- **Blogtrottr's** home form posts to `/guest/subscribe` with a per-visit `_token`, and
  `?btr_url=` doesn't fill it in.
- follow.it is a follow-a-site product, not a feed form. FeedMyInbox didn't answer.

## What was built
- `src/core/email.ts`: `DEFAULT_EMAIL_LINK`, `emailLinkProblem` (https, `{feed}` exactly once)
  and `emailLink` (the feed address encoded into the template).
- `site.yaml`'s `email_link`: the default, `false` to turn it off, or another template; anything
  else is refused with a reason.
- Each category page's intro: "Follow just this category (Atom feed), or get it by email." The
  footer: "Follow this site: Atom feed, by email, or from Mastodon or Bluesky…". Tag pages have no
  email link.
- Tests: properties that the service reads back exactly the feed address for any URL, that each
  category page has one link for exactly its own feed and tag pages none, and that turning it off
  leaves no link anywhere; config examples; e2e on the fixture site with axe. Dropping the encoding,
  or showing the link on tag pages, fails them. 46 unit, 26 browser tests.

## Next
A first real post in Ryan's own copy, and the Bridgy Fed check. A sign-up form (Buttondown or W7)
only if Ryan wants a list of his own.
