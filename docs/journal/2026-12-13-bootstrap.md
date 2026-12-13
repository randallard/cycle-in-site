# 2026-12-13: bootstrap

**What this is:** the template for a cycle-in public site. In cycle-in, Ryan asked for *"a public
page that I publish chosen selected items to that people can subscribe to different categories and
maybe even tags"*, and for anyone who forks cycle-in to be able to start their own. That became
cycle-in's Epic W, and its ADR-0035 put the site in its own repo, made from a template, with
cycle-in writing to it through prefilled-file links and holding no token.

**The interview** (run from cycle-in's session, after Ryan said *"Yea"* to creating this repo):
- **Site build:** our own small TypeScript build, not Eleventy or Astro (ADR-0008). It has the
  fewest dependencies, follows the same house rules as cycle-in, and the feeds and markup are ours
  to test.
- **Every other default, as offered** (Ryan: *"Yes all fine is what I meant"*, after first ticking
  all four "change" boxes):
  - no storage, since posts are files (ADR-0002);
  - TypeScript at provable-lite with no Rust core (ADR-0001, ADR-0005);
  - axe on built pages (ADR-0006), with no `any` registry (ADR-0007);
  - no HTTP API (ADR-0009);
  - GitHub Pages hosting (ADR-0004);
  - MIT OR Apache-2.0 (ADR-0010);
  - the template's supply-chain posture (ADR-0003).
- **Compliance review:** skipped for now. It's the untouched template; review it once it has code.

**The one choice the template didn't hand us:** the base path (ADR-0004). Every copy has its own
repo name, so the build derives the base from `GITHUB_REPOSITORY`, or from config for a custom
domain, rather than pinning one. Otherwise each fork's first deploy would 404.

**Scaffolding steps:**
- README and PROGRESS replaced, and `<PROJECT>` filled in.
- The `template` remote added, and the `new-project` skill removed.
- CODEOWNERS kept, since it's Ryan's repo.

All ten ADRs are Proposed until Ryan reads them.

## Next
1. Ryan reviews ADR-0001 to ADR-0010.
2. Mark the repo as a template on GitHub.
3. The build: cycle-in's W4.

**Later the same day:** Ryan accepted all ten (*"this is all good - move forward"*), and asked how
to make blog formatting easy to apply on GitHub Pages: the next step after this commit.
