# cycle-in-site

A template for a **cycle-in public site**: the posts you publish from
[cycle-in](https://github.com/rk-cycle-in/cycle-in), as pages and feeds on GitHub Pages.

> **Status: the first build works** (pages and feeds from posts, the `plain` theme), and this repo's
> own copy is live at https://randallard.github.io/cycle-in-site/. Every post has share links
> (Facebook, X, Bluesky, Threads, Pinterest, Mastodon, and a caption for Instagram), and each
> category can be followed by email. Banners come next. See [docs/PROGRESS.md](docs/PROGRESS.md).

## What it will do

- A page for each post (its video, images and notes), each item, each category and each tag, and a
  home page with the latest posts.
- An Atom feed for everything, for each category and for each tag, so readers follow only what they
  care about.
- Followable from Mastodon and Bluesky through [Bridgy Fed](https://fed.brid.gy/docs), and share
  links on every post.
- Email by category: each category page links to a feed-to-email service (Feedrabbit by default,
  set by `email_link` in `site.yaml`). A sign-up form through Buttondown or your own service may
  come later.

## Starting your own site

1. On GitHub, press **Use this template**, and name your repo.
2. In your new repo: **Settings → Pages → Source: GitHub Actions**.
3. Also under **Settings → Secrets and variables → Actions → Variables**, add `DEPLOY_PAGES` with
   the value `true`.
4. Start the first build: **Actions → CI → Run workflow**. The build from when you made the repo ran
   before Pages was on, so it didn't publish anything.
5. If you like, edit `site.yaml`. Until you do, the title is your repo's name, the author is your
   GitHub username, and the description is the repo's **About** text. Each commit rebuilds the site.
   Changing the About text doesn't, so press **Run workflow** again after that.
6. Add posts to `posts/` (see below).

Or let cycle-in walk you through it: on its **What next?** card, **Start your public site** opens
"Use this template" for this repo and goes through steps 2 to 5 with you. Then it keeps your
site's address in your own cycle-in, never in its code, so a fork of cycle-in never points at
someone else's site. Publishing a post from cycle-in, through GitHub's editor and without a token,
is coming in story W2.

## Linking to research

If a post comes out of researching something, link it to the research site. Research sites are
made from [research-kit](https://github.com/randallard/research-kit), one per topic: findings,
sources and decisions, checked before they're published. In the post, link to the research site.
In the research site's `mkdocs.yml`, list the post under `used_for`, so readers can go both ways.

research-kit's [walkthrough](https://github.com/randallard/research-kit/blob/main/docs/walkthrough.md) starts with how cycle-in, this site
and research sites fit together, and the path a newcomer takes between them. research-kit is new
and still being verified: issues and pull requests are welcome.

## A post

Each post is a folder in `posts/`, named `YYYY-MM-DD-short-name`, holding `index.md` and any
pictures:

```markdown
---
title: "Cello scales: two octaves"
date: 2026-12-13T14:20:00-08:00
item: cello-scales
item_name: Cello scales
category: music
tags: [cello, technique]
video: https://youtu.be/...
images:
  - file: shift.jpg
    alt: Left hand at the fourth-position shift
format: 1
---
Your notes, in Markdown.
```

`title`, `date` (with its offset), `item`, `category` and `format` are required. Every picture needs
`alt` text. If a post has a mistake, the build stops and says which file and field. The full rules
are in [ADR-0012](docs/adr/0012-a-post-is-a-folder-with-an-index-md-and-a-versioned-header.md).

**`format: 2`** is the same plus an optional `author: Your Name`, for a site more than one person
posts to. The post and its feed entries are signed with it, rather than with `site.yaml`'s `author`
([ADR-0016](docs/adr/0016-post-format-2-adds-the-posts-own-author.md)). cycle-in writes it once
you've given it your name.

## The look

`theme: plain` in `site.yaml` picks the theme. For colours and fonts, add a `custom.css` at the top
of the repo; it loads after the theme. `credit: false` removes the "Made with cycle-in" line.

## Building it yourself

```bash
pnpm install
pnpm build        # site.yaml + posts/ → dist/
pnpm serve        # look at dist/ on http://127.0.0.1:4319/
pnpm test && pnpm e2e
```

## Your posts and this repo's licence

The code is dual-licensed under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.
**The posts in your copy are yours,** under whatever terms you choose; the code's licence doesn't
cover them.

Everything in a public repo is public, including its history. A post you delete is gone from the
site, but stays in the repo's git history.

## How it's built

Scaffolded from
[`cr-ci-cd-rust-typescript-template`](https://github.com/randallard/cr-ci-cd-rust-typescript-template):
TypeScript at provable-lite, a pure core with property tests, axe checks on the built pages, and the
template's supply-chain posture. Its decisions are in [docs/adr/](docs/adr/README.md); the `1NNN`
ADRs are the template's inherited standards.
