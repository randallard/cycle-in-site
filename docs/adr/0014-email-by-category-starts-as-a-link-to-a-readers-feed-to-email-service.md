# ADR-0014: Email by category starts as a link to a reader's feed-to-email service
- Status: Superseded by [ADR-0018](0018-following-is-one-follow-page.md) (where the email links are); the rest stands, restated there
- Date: 2026-12-14
- Deciders: Ryan (story W6: "No service first", 2026-12-14); drafted by Claude; accepted by Ryan 2026-12-14

## Context
Story W6 (cycle-in's `docs/stories.md`) lets readers get new posts in the categories they choose by
email, with the sending service set in the site's config: Buttondown first, Ryan's own service
(W7) later, or none. Its "before building" check, done 2026-12-14 against Buttondown's own pricing
page and docs: the free plan covers 100 subscribers, but tags and RSS-to-email are paid add-ons at
$9 a month each, and the RSS-to-email docs describe no way to send a feed only to subscribers with
a given tag. Ryan chose to start with no sending service.

A reader-side feed-to-email service takes a feed's address and the reader's own email, and mails
them each new entry. Feedrabbit's new-subscription page reads the feed from `?url=` and keeps it
filled in (checked 2026-12-14), and is free for a reader's first 10 feeds. Blogtrottr's form posts
with a per-visit token, so it can't be filled in from a link.

## Decision
- **Each category page has "get it by email":** a plain link to the service with that category's
  feed address filled in. The footer, on every page, offers the whole site's feed the same way.
  Tags stay feeds-only, as W6 says.
- **The service is the site's config, `email_link`:** an https address with `{feed}` exactly once,
  where the encoded feed address goes. It defaults to
  `https://feedrabbit.com/subscriptions/new?url={feed}`, and `email_link: false` removes every
  email link. The build refuses any other value, saying why.
- **No form, no script and no subscriber list on the site.** The reader signs up with the service,
  which holds their address; the site never sees it.
- **Buttondown and W7 come later as their own decisions,** each a sign-up form with a box per
  category, replacing these links when one is chosen. Nothing for them is built now.

## Consequences
- Free, and nothing to run. Readers need an account with the service, and the service, not Ryan,
  decides how the email looks and how often it goes out.
- Ryan has no list: he can't see or move his email readers, and switching to Buttondown or W7
  means asking readers to sign up again.
- A forker can point `email_link` at any service that takes the feed in its address, or turn it
  off.
- If Feedrabbit stops taking `?url=`, the link still opens its page and the reader pastes the
  feed's address; the e2e test checks only our link, never the network.
