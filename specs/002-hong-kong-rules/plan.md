# Implementation Plan: Hong Kong Mahjong Rule Set

**Branch**: `002-hong-kong-rules` (spec directory; work happens on `main`, no feature branch has
been created) | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-hong-kong-rules/spec.md`

## Summary

Add Hong Kong Mahjong (Old Style, faan scoring) as a second, separately selectable rule set.
Learners can practise and play complete hands and games under it, learn the differences in a
six-lesson "Hong Kong Mahjong" module, and read a Hong Kong Rules Reference and a side-by-side
comparison with Chinese Classical. The house rules are a minimum of 3 faan to win, a 10-faan
limit and half-shooter payment (spec Clarifications).

**Technical approach**: feature 001 already routes every variable rule through the `RuleSet`
interface, and the game reducer, claims, computer players and coach all take `rules` as a
parameter. This feature:

- widens that interface: a `RuleSetId` union, `scoringUnit`, `minimumToWin` and per-variant rule
  ids;
- adds `src/engine/rulesets/hong-kong/`;
- makes the win check "complete and at least the minimum", through one shared `evaluateWin`;
- teaches the computer players and the coach to aim for faan;
- stores Hong Kong hands and games under their own keys.

As before, the written Rules Reference (`docs/rules/hong-kong.md`, at least 30 worked examples)
must be approved before scoring code is written. Chinese Classical behaviour, content and saved
data must stay exactly as they are (SC-HK-007). See [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`),
Node 25 / npm 11 for tooling. Unchanged from feature 001.

**Primary Dependencies**: unchanged: React, React Router, Tailwind CSS, Motion, dnd-kit, Vite and
vite-plugin-pwa. No new runtime dependency.

**Storage**: browser `localStorage` behind the existing `StorageAdapter`. Two new keys,
`practice-hk` and `game-hk`. Settings gain `ruleSets` (research R10). No migration of existing
data.

**Testing**: Vitest (unit, property and content lint, with coverage gates unchanged: ≥ 95% for
`src/domain` and `src/engine`); the simulation suite extended with 1,000 Hong Kong hands and
100 Hong Kong games; Playwright journeys for the Hong Kong practice table, game, module and rules
pages on the existing 7 projects, with axe, keyboard and 320 px checks.

**Target Platform**: unchanged: evergreen desktop, tablet and mobile browsers, offline after the
first load.

**Project Type**: client-only single-page web app (static deploy), extended in place.

**Performance Goals**: unchanged:
- tile feedback ≤ 100 ms;
- an opponent turn ≤ 2 s at the normal pace;
- engine decisions ≤ 10 ms, including the faan scoring in the win check;
- the initial route ≤ 250 KB gzip (research R13, amended 2026-12-30: the Hong Kong code is in the
  initial route, 168.4 KB in all).

**Constraints**:
- no account and no network;
- offline;
- WCAG 2.1 AA;
- no mixing of variants: enforced by tests (research R7, L-10);
- Chinese Classical results, content and saves are byte-for-byte unchanged.

**Scale/Scope**:
- 1 new rule set, about 25 faan patterns and 10 limit hands;
- 1 new module of 6 lessons and 1 new exercise kind;
- 3 new routes (`/rules/hong-kong`, `/rules/compare`, `/rules/chinese-classical`);
- rule-set selectors on Practice and Play.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Article | Requirement | How this plan meets it | Status |
|---------|-------------|------------------------|--------|
| I. Learning first | Teach through interaction, explain why | A 6-lesson difference module with demonstrations, exercises and checks. The coach explains faan in plain English (R9, R11). | PASS |
| II. Instructional integrity | No unexplained terms or contradictions | Hong Kong terms in the glossary with Chinese names (FR-HK-015). Lint L-10 prevents a Hong Kong lesson citing Chinese Classical rules. Content review (R14). | PASS |
| III.1–2 | The initial release is Chinese Classical, with no mixed variants | Clarified by amendment 1.0.1 (2026-12-29): these bullets apply to release 1.0 (feature 001), and later variants must never be mixed into another's. Chinese Classical stays the default and is unchanged. Hong Kong is a separate rule set that is never mixed in one hand, screen or explanation (R1, R7). | PASS |
| III.3–5 | Consistent with documented rules; one rules engine; content agrees with it | One engine, with the rule set as a parameter. L-7 per rule set. At least 30 worked examples reproduced by tests (FR-HK-004). | PASS |
| III.6–7 | Exceptions documented; ambiguity resolved as product decisions | House rules are chosen (spec). The remaining variations go into `docs/rules/hong-kong.md`, which must be approved before scoring code (R4–R6). | PASS (gate on approval) |
| III.8 | Variants as independently configurable rule sets | `RuleSet` registry with `getRuleSet(id)`. The learning platform is unchanged apart from taking the rule set from the lesson (R1, R11). | PASS |
| IV. Learn by doing | Interactive exercises; practice doesn't affect progress | Reuses the interactive exercise kinds. The Hong Kong practice table, like Chinese Classical, never changes lesson progress. | PASS |
| V. Consistent UX, accessibility | Same patterns; rule set shown in words | Selectors are standard radio groups. The table heading says "Hong Kong rules". Axe, keyboard and 320 px checks on every new screen (FR-HK-016, FR-HK-021). | PASS |
| VI. Modular architecture | Rules out of the UI; single tile definitions; strong types | Faan scoring is in the engine layer. The UI only renders `ScoreBreakdown`. The layer lint and architecture tests are unchanged and still apply. | PASS |
| VII. Offline and privacy | No account; local storage; no third parties | New local keys only. The no-network test is extended to a Hong Kong journey. | PASS |
| VIII. Testability | Mechanics, scoring and exercises tested | Worked-example fixtures, property tests for the minimum-faan check, simulation of 1,000 hands and 100 games, journeys end to end. | PASS |
| IX. Spec-driven, incremental | Stories independently deliverable | P1: rule set plus practice (US1), then the module (US2). P2: games. P3: rules pages. Each is testable on its own. | PASS |
| X. Simplicity | No unnecessary complexity | One engine, reused exercises, one new exercise kind. A heuristic faan planner, not a search (R8). | PASS |

No violations, so Complexity Tracking is empty.

**Constitution review** (Governance: a change of product direction): held on 2026-12-29 for this
feature. It produced PATCH amendment 1.0.1 to Article III, which makes clear that adding Hong Kong
as an independent rule set after release 1.0 complies.

**Post-design re-check (after Phase 1)**: PASS. The data model and contracts keep:
- Chinese Classical's types and stored data compatible (all additions are optional or new keys);
- all Hong Kong logic inside `src/engine` and `src/coach`;
- citations per variant.

## Project Structure

### Documentation (this feature)

```text
specs/002-hong-kong-rules/
├── spec.md
├── plan.md              # This file
├── research.md          # Phase 0: decisions R1–R14
├── data-model.md        # Phase 1: entities and changes to feature 001's
├── quickstart.md        # Phase 1: validation scenarios HK-V1 to HK-V10
├── contracts/
│   ├── rules-engine-hk.md     # RuleSet changes, evaluateWin, faan scoring, payment
│   ├── learning-content-hk.md # Module, lesson rule set, countFaan, lint L-10 and L-11
│   ├── persistence-hk.md      # New keys, settings, validation
│   └── ui-hk.md               # Selectors, table label, routes, rules pages
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
docs/rules/
├── hong-kong.md              # NEW: the Hong Kong Rules Reference (HK- ids, ≥ 30 worked examples)
├── comparison.md             # NEW: side by side, citing both documents
└── content-review-hk.md      # NEW: the accuracy review of the Hong Kong content

src/engine/
├── rules/
│   ├── types.ts              # RuleSetId, scoringUnit, minimumToWin, ruleIds; ScoreBreakdown.unit/faan
│   ├── ruleIds.ts            # CC_RULES (unchanged values) + HK_RULES
│   └── registry.ts           # NEW: getRuleSet(id), RULE_SETS
├── rulesets/
│   ├── chinese-classical/    # Unchanged behaviour; gains the new interface fields
│   └── hong-kong/            # NEW: index, patterns (faan), limitHands, payment, rotation, fixtures
├── game/
│   ├── evaluateWin.ts        # NEW: shared scoring context + minimum check (from scoreOutcome.ts)
│   ├── explainIllegal.ts     # Win and win-claim legality through evaluateWin
│   ├── claims.ts             # Win claims through evaluateWin
│   └── types.ts              # HandState.ruleSetId: RuleSetId
└── ai/
    └── faanPlan.ts           # NEW: reachable-faan estimate used by the beginner policy

src/coach/                    # hk.* templates; the faan outlook and claim warnings
src/learning/
├── content/
│   ├── hk-hong-kong/         # NEW: 6 lessons + index (ruleSet: 'hong-kong')
│   ├── glossary.ts           # Hong Kong terms with variant: 'hong-kong'
│   └── types.ts              # ModuleId 'hk', Module.track/requires, Lesson.ruleSet, countFaan
└── engine/                   # answerKey and graders take the lesson's rule set; progression tracks

src/persistence/              # practice-hk / game-hk keys; settings.ruleSets; validators
src/ui/
├── features/practice/        # Rule-set selector; one store per rule set
├── features/play/            # Rule-set selector; games per rule set
├── features/rules/           # Chooser, /rules/hong-kong, /rules/compare
├── features/exercises/       # CountFaanExercise
└── components/               # ScoreBreakdownView/SettlementView render faan; table rule label

tests/
├── simulation/               # Hong Kong hands and games
└── e2e/                      # hk-practice, hk-play, hk-module, hk-rules specs
```

**Structure Decision**: the existing single-project layout and its layers (domain → engine →
coach → learning → persistence → UI → app) are kept. The Hong Kong rules live entirely in
`src/engine/rulesets/hong-kong/`, beside Chinese Classical. Everything else gains a rule-set
parameter instead of a Chinese Classical import.

## Delivery order (for /speckit-tasks)

1. **Foundation**:
   - widen `RuleSet` and `ScoreBreakdown` (R1, R3);
   - add the registry and per-variant rule ids (R7);
   - add `evaluateWin` (R2);
   - get every existing test passing unchanged. This is the proof of SC-HK-007.
2. **Rules Reference**: draft `docs/rules/hong-kong.md` with at least 30 worked examples.
   **Checkpoint: the product owner approves it.**
3. **US1**:
   - the Hong Kong rule set (patterns, limit hands, payment, rotation);
   - fixtures reproduce every example;
   - the faan planner and coach;
   - persistence keys and settings;
   - the Practice selector;
   - the `/rules/hong-kong` page for "Why?" links;
   - simulation of 1,000 hands;
   - end-to-end tests.
4. **US2**: module types and lint, `countFaan`, the six lessons, glossary, end-to-end tests.
5. **US3**: Play selector, games per rule set, simulation of 100 games, end-to-end tests.
6. **US4**: the rules chooser, `/rules/chinese-classical`, the comparison document and its anchor
   test, and the variant side notes rewritten to link to the Hong Kong pages. (`/rules/hong-kong`
   and its "Why?" links ship with US1.)
7. **Polish**: content accuracy review (R14), the usability protocol addendum for SC-HK-005 and
   SC-HK-006, bundle check, full validation.

## Complexity Tracking

No constitution violations to justify.
