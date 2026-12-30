# Validation report: feature 002, Hong Kong rules (T080)

**Date**: 2026-12-29
**Checked against**: [quickstart.md](quickstart.md) HK-V1 to HK-V10 and [baseline.md](baseline.md)
**Status**: automated checks pass; owner decisions and the usability sessions are pending (below)

## Gates

| Gate                               | Feature 001 baseline              | Now                                                  |
| ---------------------------------- | --------------------------------- | ---------------------------------------------------- |
| `npx prettier --check src tests docs specs` | pass                     | pass                                                 |
| `npm run lint`                     | pass                              | pass                                                 |
| `npx tsc -b`                       | pass                              | pass                                                 |
| `npm test` (coverage thresholds)   | 49 files, 385 tests               | 64 files, 593 tests, all pass, thresholds met        |
| `npm run test:sim`                 | 3 tests                           | 5 files, 6 tests, all pass                           |
| `npm run build` (bundle check)     | 154.9 KB initial                  | 168.4 KB initial (budget 250 KB), pass               |
| `npx playwright test` (7 projects) | 408 passed, 0 failed, 285 skipped | 530 passed, 0 failed, 338 skipped (24.3 min)        |

Every feature 001 test still passes. Feature 001 tests that changed were only re-pointed to the new
addresses and headings (`/rules` → `/rules/chinese-classical`, "Game in progress" → "Chinese
Classical game in progress"); none had an expected rule, score or result changed.

After the owner decisions (2026-12-30) the full suite was run again: 509 passed and 21 failed,
all in `hk-practice.spec.ts`. The first version of the Practice lock also counted the automatic pass,
so the choice locked before the learner's first move. With that fixed, `hk-practice`, `no-network`
and `offline` pass on all 7 projects (31 passed, 4 skipped).

## HK-V1 to HK-V10

| Check  | What                            | Evidence                                                                                                                                                     | Result |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| HK-V1  | Chinese Classical unchanged     | Feature 001 suite; rule-id and 200-win scoring snapshots; feature 001 save fixtures load unchanged (`persistence`)                                            | Pass   |
| HK-V2  | Worked examples                 | `rulesets/hong-kong` fixture and doc-example tests                                                                                                           | Pass   |
| HK-V3  | Minimum faan                    | `evaluateWin` property test; `e2e/hk-practice.spec.ts` refusal                                                                                               | Pass   |
| HK-V4  | Practice hand                   | `e2e/hk-practice.spec.ts`; separate saves per rule set                                                                                                       | Pass   |
| HK-V5  | Module                          | `e2e/hk-module.spec.ts`; lint L-7, L-10, L-11, L-12; `progression.hk.test.ts`                                                                                | Pass   |
| HK-V6  | Full game                       | `e2e/hk-play.spec.ts`; `hk-games.sim.test.ts`                                                                                                                | Pass   |
| HK-V7  | Simulation                      | 1,000 hands and 100 games, no invariant broken; 2,843 game hands, 23.9% drawn (≤ 35%); single-hand conversion ≥ 41.4% (`hk-hands.sim.test.ts`). See note A   | Pass*  |
| HK-V8  | No mixing                       | `ruleIds.test.ts`, lint L-10, `e2e/hk-rules.spec.ts` ("Why?" opens `/rules/hong-kong#HK-…`); [content review](../../docs/rules/content-review-hk.md) cross-check | Pass   |
| HK-V9  | Rules pages                     | `e2e/hk-rules.spec.ts`; lint L-12. See note B on the bundle                                                                                                  | Pass*  |
| HK-V10 | Accessibility, offline, privacy | `a11y`, `keyboard-journey`, `responsive`, `offline`, `no-network`, extended with Hong Kong routes and states (T075, T076)                                    | Pass   |

\* passes as specified; see the note, now decided by the owner.

### Note A: ready-hand conversion inside full games

Over the same 100 seeded games, the computer players convert ready hands at 40.99% under Hong Kong
and 41.01% under Chinese Classical. The feature 001 single-hand baseline (41.4%) is met by the
single-hand simulation. The in-game figure is reported, not asserted. **Owner decision
(2026-12-30)**: the single-hand check is enough; FR-HK-018 now says so.

### Note B: Hong Kong code is in the initial download

Research R13 planned the Hong Kong rule set and lessons as on-demand code. They are in the initial
chunk, because the rule-set registry and the curriculum are imported synchronously (by the
rule-set choice, the progress provider and progression). The initial route is 168.4 KB gzip, up
13.5 KB from 154.9 KB and well within the 250 KB budget. `scripts/check-bundle-size.mjs` reports
this rather than failing. **Owner decision (2026-12-30)**: accepted; R13 amended.

## Content and usability

- [Hong Kong content review](../../docs/rules/content-review-hk.md): 3 findings fixed (the test-out
  question 9 now names the dealer; the lesson 3 stacking sentence narrowed; a stray "0"), 2 decisions
  made; approved by the owner (2026-12-30).
- [Usability protocol](../../docs/usability/protocol.md): Hong Kong addendum with engine-checked keys
  (Appendices C and D) for SC-HK-005 and SC-HK-006. Sessions with participants have not been run;
  SC-HK-005 and SC-HK-006 are **not yet measured**.

## Owner decisions (2026-12-30)

1. "About this variant" in `docs/rules/chinese-classical.md` approved as written (v1.0.3).
2. Hong Kong content review: O1 keep the five Chinese names and add them to the Hong Kong Rules
   Reference (done in v1.0.1); O2 applied. Content approved by the owner (2026-12-30).
3. Note A: the single-hand check is enough (FR-HK-018 clarified). Note B: accepted (R13 amended).
4. Practice now locks the rule-set choice from the learner's first discard or claim until the hand ends or a
   new one starts (FR-HK-016); `e2e/hk-practice.spec.ts` checks it.
5. m7-t-q7 and m8-t-q2 now give the engine's answers, and the content lint checks every module's
   test-out. Feature 001 T187 still awaits the owner's spot-check of Modules 5, 7 and 8, P2 and
   sign-off.

## Still open

- SC-HK-005 and SC-HK-006 need usability sessions with participants (task T081).
- Feature 001 T187.
