# Stance review — 2026-12-16
- Reviewer: Claude (Opus 5.5), for Ryan, as gap 4 of the [2026-12-16 compliance review](../compliance/2026-12-16.md)
- Previous: first

## Checked

1. **Every ADR read (0001–0041); promotion conditions.**
   - ADR-0001 and ADR-0005 (no Rust or WASM core): promote if the site grows logic whose mistake would
     publish something the person didn't choose. There's no filtering logic in `src/` (`git grep` for
     private or visibility finds only the share form's `hidden` attribute). **Unchanged.**
   - ADR-0002 (no storage): promote if readers write anything (comments, sign-ups). None. **Unchanged.**
   - ADR-0007 (no `any` registry): promote if a dependency forces `any`. `git grep` finds no `any` in
     `src/`; the only `eslint-disable` lines are two `no-control-regex` in `src/core/text.ts` and its
     test. **Unchanged.**
   - ADR-0008 (its own small build): weigh a generator again if it needs image resizing, pagination or
     i18n. None asked for. **Unchanged.**
   - ADR-0011 (themes in config): revisit for a theme gallery. None. **Unchanged.**
   - ADR-0012 (versioned post header): no posts published yet, so no version change has been tested. **Unchanged.**
2. **"Not yet" claims.** ADR-0012: embeds beyond `video` wait for a later header version. Still true,
   and nothing asks for them. TypeScript 7 (ADR-1010), as in cycle-in's review of the same day:
   typescript-eslint v8.76.0 supports `<6.1.0`, so the first exit trigger isn't met, and the oxlint +
   tsgolint trial hasn't been run.
3. **Config against pnpm's current baseline** (https://pnpm.io/settings/build and
   https://pnpm.io/supply-chain-security, read 2026-12-16). **Stale:** `pnpm-workspace.yaml` set
   `onlyBuiltDependencies: []`, which pnpm 11 removed: "The following settings have been removed in
   v11 and replaced by `allowBuilds`: `onlyBuiltDependencies`, …". pnpm 12.29 ignores it without a
   warning (a locked install here printed none). The **v13.0.0-alpha.0** notes say it is "now
   reported as unrecognized" and the install fails with `ERR_PNPM_UNRECOGNIZED_WORKSPACE_SETTINGS`.
   The posture held only because `strictDepBuilds: true` fails any unreviewed build script.
   **Fixed in this change:** `allowBuilds: {}`; a locked install passes with the lockfile
   unchanged. The rest of the baseline (`strictDepBuilds`, `minimumReleaseAge: 1440`,
   `trustPolicy: no-downgrade`, `blockExoticSubdeps`) is set explicitly.
4. **Advisories.** `pnpm audit`: none; `audit signatures`: all 310 verified. November's npm campaigns
   name nothing in the lockfile. keyv is 5.6.0; ChainDrop's malicious release was 6.0.0
   (`MAL-2026-11524`). **Not exposed.**
5. **Rigor tier.** The core renders posts, feeds and share links; nothing in it wants a proof.
   provable-lite stands. **Unchanged.**
6. **Template drift.** No `template` remote. Inherited ADRs 1000–1025 identical; 1026–1035 and the
   template's current `project-conventions` are copied in on this branch.
7. **Last review's deferrals.** First review.
8. **Package-manager majors.** pnpm 13 is alpha only (13.0.0-alpha.0, 2026-12-11). Next look at its
   first stable release, which will also enforce item 3's fix.
9. **HTTP API standard.** No `.spectral/api-standards.lock`; ADR-0009 (no HTTP API). n/a.

## Findings

1. **`onlyBuiltDependencies` was a dead setting** (item 3), fixed here. The same dead key was in
   branching-video (fixed the same way, `allowBuilds: {}`) and cycle-in (a stray line beside its real
   `allowBuilds`, removed), all on their `compliance-2026-12-16` branches. The compliance checklist
   now names only `allowBuilds`.
2. Nothing else is stale.

## Actions

- **Done on this branch:** `allowBuilds: {}` in place of `onlyBuiltDependencies: []`; ADRs 1026–1035;
  the current `project-conventions`; `.env.example`.
- **No ADRs proposed.** The fix carries out ADR-1016 (explicit supply-chain settings) as written; it
  doesn't change a decision.
- **Next review due:** 2027-01-15.
