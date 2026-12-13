# cycle-in-site

A template for a **cycle-in public site**: the posts you publish from
[cycle-in](https://github.com/randallard/cycle-in), as pages and feeds on GitHub Pages.

> **Status: scaffolding.** The architecture is decided ([docs/adr/](docs/adr/README.md)); the
> build isn't written yet. See [docs/PROGRESS.md](docs/PROGRESS.md).

## What it will do

- A page for each post (its video, images and notes), each item, each category and each tag, and a
  home page with the latest posts.
- An Atom feed for everything, for each category and for each tag, so readers follow only what they
  care about.
- Followable from Mastodon and Bluesky through [Bridgy Fed](https://fed.brid.gy/docs), and share
  links on every post.
- Email sign-up by category, through Buttondown or your own service, set in the site's config.

## Starting your own site (once the build exists)

1. On GitHub, press **Use this template**, and name your repo.
2. In your new repo: **Settings → Pages → Source: GitHub Actions**.
3. In cycle-in, choose **Start your public site** and paste your repo's address. cycle-in then
   publishes posts into it through GitHub's editor; it never holds a token.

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
