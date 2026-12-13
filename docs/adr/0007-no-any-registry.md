# ADR-0007: No `any` registry
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
ADR-1012 also offers an `any` registry: a tracked list of every `any` in the code, for projects where untyped holes need watching.

## Decision
No registry. The strictness bar (ADR-1011) already bans `any` through lint, and this code base is small.

## Alternatives considered
- **A registry:** worthwhile in a large code base with legitimate escapes; here it would be an empty list to maintain.

## Consequences
- **Promotion condition:** if a dependency forces `any` (an untyped Markdown plugin, say) and a lint exception is needed, add the registry with its first entry, by a new ADR.
