# Feature 001 Baseline (before feature 002)

Recorded for T003, before any Phase 2 change. These counts are the reference for SC-HK-007
(HR-1) and FR-HK-018 (HR-8). Commit: `b341575` (app code identical to `91d63cc`).

## Test counts

| Gate | Result |
|------|--------|
| `npm test` (unit, coverage gates) | 49 files, 385 tests, all pass, thresholds met (2026-12-29) |
| `npm run test:sim` | 3 files, 3 tests, all pass: 1,000 hands, 100 games, and the computer-player baseline below |
| `npx playwright test` (7 projects) | 408 passed, 0 failed, 285 skipped (engine- or device-only tests). The full run was at `91d63cc`, the Phase 11 commit; the app code has not changed since |

The computer-player baseline test, `tests/simulation/cc-strength.sim.test.ts`, was added by this
task. Without it, feature 001's simulation suite has 2 tests.

## Saved data from feature 001

`scripts/capture-saves.mjs` was run against a `build:e2e` preview of this code. It wrote
`src/persistence/fixtures/feature-001/{progress,settings,practice,game}.json`, each with
`schemaVersion: 1`:

- **progress**: Module 1, Lesson 1 in progress at step 2;
- **settings**: coaching turned on;
- **practice**: hand seed 33 after one discard;
- **game**: East round, seed 21, after one discard.

T007 checks that they load unchanged.

## Computer players under Chinese Classical (seeds 1–1000)

Measured by `measureStrength` in `tests/simulation/metrics.ts` and pinned in
`tests/simulation/cc-strength.sim.test.ts`:

| Measure | Value |
|---------|-------|
| Hands | 1,000 |
| Wins | 904 |
| Draws | 96 (draw rate **9.6%**) |
| Seats that reached a ready hand with a legal winning wait | 2,181 |
| Of those, hands won by that seat | 904 |
| **Ready-hand conversion** | **41.4%** (904 / 2,181) |

Under FR-HK-018, the Hong Kong ready-hand conversion must be at least 41.4%, and at most 35% of
Hong Kong hands may be drawn.

## After foundation (T018, Phase 2)

| Gate | Before | After Phase 2 |
|------|--------|---------------|
| `npm test` | 49 files, 385 tests | 52 files, 409 tests, all pass, thresholds met. The 24 new tests are for the registry, the per-variant rule ids, `evaluateWin` and the minimum to win, saved-data compatibility and the faan score views. Every feature 001 test passes without being edited |
| `npm run test:sim` | 3 tests | 3 tests, all pass; the Chinese Classical baseline (41.4% conversion, 9.6% drawn) is unchanged |
| `npm run build` | 154.9 KB initial | 154.9 KB initial (budget 250 KB) |
| `npx playwright test` | 408 passed, 285 skipped | 408 passed, 0 failed, 285 skipped (14.7 min) |

Chinese Classical behaviour is pinned by snapshots: its rule ids (`ruleIds.test.ts`) and the
scoring and settlement of 200 simulated wins (`evaluateWin.test.ts`). Both were written before the
engine changes and still match.
