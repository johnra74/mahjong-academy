# Quickstart and Validation Guide: Hong Kong Mahjong Rule Set

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

Setup, scripts and dev flags are the same as feature 001's
[quickstart](../001-mahjong-learning-platform/quickstart.md). The
`npm run check` gate now also covers the Hong Kong fixtures, lint, simulations and end-to-end
tests. This guide lists the scenarios that prove the Hong Kong feature works. Contracts:
[rules engine](./contracts/rules-engine-hk.md), [learning content](./contracts/learning-content-hk.md),
[persistence](./contracts/persistence-hk.md), [UI](./contracts/ui-hk.md).

## Prerequisite gate

`docs/rules/hong-kong.md` must be **approved by the product owner** before scoring work starts.
That means: its version line says "Approved", it names its source, it records each house-rule
decision (minimum 3, limit 10, half-shooter, the faan table, rotation, the dead wall), and it has
at least 30 worked examples.

## Validation scenarios

| # | Scenario | Steps | Expected | Automated |
|---|----------|-------|----------|-----------|
| HK-V1 | Chinese Classical unchanged | Run the whole feature 001 suite. Load saves made by a feature 001 build. | Everything passes unchanged; saves resume with no notice. | All of feature 001's tests; `persistence` fixtures (HS-1) |
| HK-V2 | Worked examples | Run the Hong Kong fixture tests. | All ≥ 30 examples match: patterns, faan, cap, base and payments. | `rulesets/hong-kong/scoring.fixtures.test.ts`, `docExamples.test.ts` (HR-2) |
| HK-V3 | Minimum faan | At `/practice?seed=<below-minimum seed>&pace=instant` with Hong Kong chosen, try to declare the complete but 2-faan hand. | Refused with "complete, but only 2 faan; you need 3". Play continues. | `evaluateWin` property test (HR-3); `e2e/hk-practice.spec.ts` (HU-2) |
| HK-V4 | Practice hand | Choose Hong Kong, play to the end with coaching, reload mid-hand, then switch to Chinese Classical and back (on the resume screen; at the table the choice is locked after your first discard or claim, FR-HK-016). | Hong Kong label throughout; the faan breakdown and payments at the end; both hands resume separately. | `e2e/hk-practice.spec.ts` (HU-1, HU-3); HS-2 |
| HK-V5 | Module | Without m1–m6, open the Hong Kong module; then with `?unlock=all` complete it, including a wrong faan count. | Locked with the reason. The wrong count names the missed pattern. Passing leaves Chinese Classical completion unchanged. | `e2e/hk-module.spec.ts` (HU-4); content lint L-7 and L-10–L-12 |
| HK-V6 | Full game | `/play`, choose Hong Kong and East round only, at `?pace=instant`; reload between hands. | Payments and totals per hand; the dealer stays after a dealer win or a draw; final standings. | `e2e/hk-play.spec.ts`; `test:sim` (HR-7) |
| HK-V7 | Simulation | `npm run test:sim`. | 1,000 Hong Kong hands and 100 Hong Kong games with no invariant broken. Computer players' ready-hand conversion, over single seeded hands, is at least Chinese Classical's (FR-HK-018), and at most 35% of Hong Kong hands are drawn. | `tests/simulation/hk-*.sim.test.ts` (HR-6 to HR-8) |
| HK-V8 | No mixing | Run the lint and the rule-id tests. Open "Why?" from a Hong Kong table. | No `CC-` citation in Hong Kong content or play, and the reverse. The link opens `/rules/hong-kong#HK-…`. | `ruleIds.test.ts` (HR-4), lint L-10, `e2e/hk-rules.spec.ts` (HU-5) |
| HK-V9 | Rules pages | Open `/rules`, `/rules/hong-kong`, `/rules/compare`; follow a comparison link. | Both references and the comparison render with contents; every comparison citation resolves. | `e2e/hk-rules.spec.ts`; lint L-12 |
| HK-V10 | Accessibility, offline, privacy | Run the end-to-end tests on all 7 projects. Go offline and open a Hong Kong lesson and a Hong Kong practice hand. | No axe violations; keyboard-only and 320 px pass; works offline; no outside requests; stored fields are on the allow-list. | `e2e/a11y`, `keyboard-journey`, `responsive`, `offline`, `no-network` (extended with Hong Kong) (HU-6, HU-7, HS-4) |

## Manual (usability)

SC-HK-005 and SC-HK-006 are measured with a Hong Kong addendum to
[docs/usability/protocol.md](../../docs/usability/protocol.md): a 10-hand "valid win or not"
set (verdicts from the engine, including below-minimum hands), 5 faan-counting hands and a Hong
Kong practice hand.
