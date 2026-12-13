# ADR-0005: No Rust core compiled to WASM
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
ADR-1015 says logic needing more than provable-lite moves to a Rust core compiled to WASM. ADR-0001 found nothing here that needs it.

## Decision
No WASM core. All logic is TypeScript in the pure core.

## Alternatives considered
- **A Rust core for feed generation:** no invariant that would justify a second toolchain in a repo meant to be easy to copy.

## Consequences
- **Promotion condition:** the same as ADR-0001's: logic whose mistake would publish something unchosen.
