# ADR-0009: No HTTP API
- Status: Accepted
- Date: 2026-12-13 (accepted the same day: Ryan, *"this is all good - move forward"*)
- Deciders: Ryan (bootstrap interview, 2026-12-13: *"Own small TS build"*, and the defaults: *"Yes all fine"*); proposed by Claude

## Context
ADR-1019 asks at project start whether a project exposes or consumes an HTTP API; if it does, it gets an OpenAPI contract linted against the vendored standards.

## Decision
No HTTP API. The site is static files; the build reads local files only. The `api-lint` job skips itself.

## Alternatives considered
- **A small API for sign-ups or counts:** that's story W7's service, a separate project, which will have its own contract.

## Consequences
- Email sign-up forms on the site post to a third party (Buttondown, story W6) or to W7's service, whose API is that project's contract, not this one's.
