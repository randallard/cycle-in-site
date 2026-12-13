# ADR-0003: The supply-chain posture is the template's, unchanged
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
The template sets a supply-chain posture for pnpm projects: explicit pnpm settings (ADR-1016), a Renovate config (ADR-1021) with routine updates merging themselves (ADR-1023), security fixes waiting out the age gate (ADR-1025), the OSV scan over the whole lockfile (ADR-1018), SHA-pinned actions, and secret scanning. A public site that others copy should carry the same.

## Decision
Adopt the template's posture as is, with no deviations. Keep runtime and build dependencies to the fewest that do the job (ADR-0008 names them).

## Alternatives considered
- **Loosening it for a 'just a static site' project:** the build runs in CI with write access to Pages, and forks inherit whatever this repo pins.

## Consequences
- Each added dependency has to clear the same age gate and scans as cycle-in's.
- No deviations means no 0NNN ADR citing a 1NNN; if one is ever needed, it gets its own.
