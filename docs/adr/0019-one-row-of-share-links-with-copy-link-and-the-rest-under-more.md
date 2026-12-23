# ADR-0019: One row of share links, with Copy link, and the rest under More…
- Status: Accepted
- Date: 2026-12-23
- Deciders: Ryan (design pass, 2026-12-23: *"One quiet row"* from a menu); drafted by Claude; accepted by Ryan 2026-12-23
- Supersedes: [ADR-0013](0013-share-links-are-plain-links-and-the-sites-one-script-only-adds-to-them.md)
  (what the script does, and the layout; the rest of it is restated here unchanged)

## Context
ADR-0013 put all of sharing on view under each post, with a heading, *Share this post*:
- five links;
- the Mastodon server box and its button;
- an Instagram section.

On a phone that was longer than most posts. The one thing nearly everyone shares with, a link to
paste, had no button at all.

## Decision
**Under each post, one row: *Share*, then Copy link, Bluesky, Facebook and X, then More….**
- **More…** is a `<details>`. Inside it are Threads and Pinterest (when the post has a picture), the
  Mastodon server box, and Instagram's image and caption.
- **Copy link** copies the post's address. If copying fails it says to copy from the address bar.

**The site's one script does three things:**
- It shows Copy link.
- It shows the Mastodon box and opens that server's share page, remembering the server.
- It shows Copy caption.

All three start `hidden`, so without script none of them shows, and everything else still works.

**Unchanged from ADR-0013:**
- Every share link is a plain `<a>`, built in the pure core, opening in a new tab with
  `rel="noopener noreferrer"`. Bluesky's text is fitted by shortening the title.
- The script is first-party TypeScript under the same checks, loaded as a module from a file, only
  on post pages. Its types are stripped at build time.
- The escaping property allows exactly this script, once, on post pages only.

## Alternatives considered
- **Keep everything in view and restyle it:** every option one tap closer, at the cost of a share
  block longer than the post.
- **The Web Share API (`navigator.share`) as the one button:** the phone's own share sheet. But not
  every desktop browser has it, and the plain links would still be needed beside it.

## Consequences
- Sharing to Threads, Pinterest, Mastodon or Instagram takes one more tap, on More….
- The script gains a few lines and a test: Copy link puts the post's address on the clipboard.
