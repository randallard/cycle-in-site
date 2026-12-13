# ADR-0001: TypeScript at provable-lite, with no Rust core
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
cycle-in-site turns a person's posts (Markdown files) into a static site: post pages, item pages, category and tag pages, and Atom feeds. It is the template that every cycle-in public site is made from (cycle-in ADR-0035, story W1). Its logic is grouping, sorting, escaping and formatting: worth testing hard, not worth proving. Its sibling, cycle-in, made the same choice (cycle-in ADR-0001).

## Decision
- **TypeScript**, at the template's strictness bar (ADR-1011), on the **provable-lite** rung (ADR-1002): a pure core (posts in, pages and feeds out, no IO) with `fast-check` property tests, and a thin shell that reads files and writes `dist/`.
- **No Rust.** The template's Rust jobs skip themselves (no `Cargo.toml`), so no Kani harness is owed (ADR-1004).

## Alternatives considered
- **Rust for the build** (provable, with Kani): sound and fast, but nothing here is an invariant whose violation harms anyone, and the people who fork cycle-in are more likely to read TypeScript.
- **Plain JavaScript:** no compile step, but loses the strict compiler, the first thing provable-lite rests on.

## Consequences
- Feeds and pages are checked by property tests (for example: every post is in exactly the feeds of its category and tags; every feed is well-formed XML), not proofs.
- **Promotion condition:** if the site grows logic whose mistakes would publish something the person didn't choose (for example private-item filtering), move that logic to a Rust core compiled to WASM (ADR-1015), with its own ADR.
