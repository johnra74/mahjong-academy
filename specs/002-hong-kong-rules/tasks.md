---

description: "Task list for the Hong Kong Mahjong rule set"
---

# Tasks: Hong Kong Mahjong Rule Set

**Input**: Design documents from `/specs/002-hong-kong-rules/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: **Required.** Constitution Article VIII (NON-NEGOTIABLE) requires automated tests for
every mechanic, scoring rule, exercise and critical journey. In each phase, write the test tasks
first and make sure they fail before implementing.

**Organization**: Tasks are grouped by user story. Phase 2 (foundation) must leave every feature
001 test passing unchanged (SC-HK-007). Phase 3 is a **hard gate**: the product owner approves
`docs/rules/hong-kong.md` before any Hong Kong scoring code is written (constitution III.7).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: Which user story the task belongs to (US1–US4)
- Paths are relative to the repository root

## Conventions for every task

- **Everything from feature 001 still applies**: the layer rules, lesson structure (5-question
  checks, 10-question test-outs, ≤ 120 words per step), claims in content (L-7) and accessibility
  in every story (`expectNoA11yViolations`, `expectNoHorizontalScroll` at 320 px). See
  `specs/001-mahjong-learning-platform/tasks.md` § Conventions.
- **Types and names**: copy them exactly from `specs/002-hong-kong-rules/data-model.md` and
  `contracts/*.md` (for example `RuleSetId`, `minimumToWin`, `evaluateWin`, `faanOutlook`,
  `practice-hk`). Do not invent alternatives.
- **No mixing of variants** (FR-HK-007): Hong Kong code, content and messages cite only `HK-`
  rule ids, listed in `HK_RULES` and given a `{#HK-…}` section in `docs/rules/hong-kong.md`.
  Shared engine code gets ids from `rules.ruleIds`, never from a constant import.
- **Chinese Classical is frozen**: no task may change a Chinese Classical rule, result, rule id
  value or stored-data shape, or any Chinese Classical lesson text **except** the variant side
  notes that the US4 task on side notes updates. If a feature 001 test needs editing for a reason other than a
  mechanical import or signature change, stop and report it.
- **Rules questions**: if a rule isn't settled in the approved Hong Kong Rules Reference, don't
  decide it in code. Raise it with the product owner and record the decision in the document.

---

## Phase 1: Setup

**Purpose**: Folders and test scaffolding for the new rule set

- [X] T001 Create `src/engine/rulesets/hong-kong/` (with `fixtures/`), `src/learning/content/hk-hong-kong/` and an empty `docs/rules/hong-kong.md` with a "Draft, not approved" version line, per plan.md § Project Structure
- [X] T002 [P] Capture feature 001 saved-data fixtures for HS-1: write a script `scripts/capture-saves.mjs` that plays a seeded practice hand and a seeded game with the current build and writes the envelopes for `progress`, `settings`, `practice` and `game` to `src/persistence/fixtures/feature-001/*.json`. Run it **before** any Phase 2 change and commit the output
- [X] T003 [P] Record the feature 001 baseline: run `npm test`, `npm run test:sim` and `npx playwright test`, and save the pass counts, plus the Chinese Classical simulation's win rate on seeds 1–1000, to `specs/002-hong-kong-rules/baseline.md` (used by HR-1 and HR-8); also record, on seeds 1–1000, the Chinese Classical computer players' ready-hand conversion (of hands where a player reaches a ready hand with a waiting tile that would make a legal win, the share it wins) and draw rate

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: Widen the engine so it can hold a second rule set, with **no behaviour change**.
Every existing test must pass at the end of this phase.

### Tests for the foundation

- [X] T004 [P] Write `src/engine/rules/registry.test.ts`: `getRuleSet('chinese-classical')` returns the existing rule set; `RULE_SETS` lists rule sets in display order; an unknown id throws
- [X] T005 [P] Extend `src/engine/rules/ruleIds.test.ts`: each rule set's `ruleIds` values all have a `{#ID}` section in that rule set's `rulesDocument`; no `HK_RULES` value starts with `CC-` and no `CC_RULES` value starts with `HK-` (HR-4); `CC_RULES` values equal feature 001's (snapshot); for every rule set with `minimumToWin > 0`, `ruleIds.WIN_MINIMUM_FAAN` is defined
- [X] T006 [P] Write `src/engine/game/evaluateWin.test.ts`: for Chinese Classical, `evaluateWin` gives the same breakdown `scoreWin` gave for every hand in `src/engine/rulesets/chinese-classical/fixtures/scoring-examples.ts`, and `meetsMinimum` is always true (`minimumToWin` 0)
- [X] T007 [P] Write `src/persistence/compat.test.ts` (HS-1): every fixture from T002 loads through its store to a value deep-equal to its stored data, with no notice raised

### Implementation for the foundation

- [X] T008 Widen `src/engine/rules/types.ts` per data-model.md §1–2: add `RuleSetId = 'chinese-classical' | 'hong-kong'`; `RuleSet` gains `scoringUnit: 'points' | 'faan'`, `minimumToWin: number`, `ruleIds: RuleIdTable` and `rulesDocument: string`; `ScoreLine` gains `faan?: number`; `ScoreBreakdown` gains `unit: 'points' | 'faan'`, `totalFaan?: number`, `faan?: number` and `meetsMinimum: boolean`. Validation: "`minimumToWin ≥ 0` and `≤ limit`". `RuleIdTable` declares `WIN_MINIMUM_FAAN?: RuleId` as an optional key
- [X] T009 Split `src/engine/rules/ruleIds.ts` into `CC_RULES` (values unchanged) and an empty `HK_RULES`, typed as `RuleIdTable`. Keep the existing named exports as re-exports of `CC_RULES` so Chinese Classical-only code keeps compiling
- [X] T010 Add the new fields to `src/engine/rulesets/chinese-classical/index.ts` (`scoringUnit: 'points'`, `minimumToWin: 0`, `ruleIds: CC_RULES`, `rulesDocument: 'docs/rules/chinese-classical.md'`), and make `scoring.ts` set `unit: 'points'` and `meetsMinimum: true` on every breakdown
- [X] T011 Create `src/engine/rules/registry.ts` with `getRuleSet(id)` and `RULE_SETS` (Chinese Classical only for now) (depends on T008–T010)
- [X] T012 Create `src/engine/game/evaluateWin.ts`: move the scoring-context building (seat wind, round wind, flags for last tile, loose tile, robbing the Kong, Heavenly and Earthly Hands) out of `src/engine/game/scoreOutcome.ts`. Return `{ complete, breakdown?, meetsMinimum }`, where `breakdown` is the best decomposition by `finalScore`. Rewrite `scoreWin` on top of it with an unchanged signature and output
- [X] T013 Route win legality through `evaluateWin` in `src/engine/game/explainIllegal.ts` (`declareWin` and `claim: 'win'`) and `src/engine/game/claims.ts`. When `complete && !meetsMinimum`, return the violation `rules.ruleIds.WIN_MINIMUM_FAAN` with params `{ faan, minimum }`. Run the minimum check only when `rules.minimumToWin > 0`, so Chinese Classical never reaches it
- [X] T014 Replace shared-engine rule-id constant imports with `rules.ruleIds.<NAME>` in `src/engine/game/*.ts` and `src/coach/*.ts`, wherever a violation or explanation is produced for the current hand's rule set
- [X] T015 Widen `HandState.ruleSetId` to `RuleSetId` in `src/engine/game/types.ts`, and add the optional `Game.ruleSetId` (missing means Chinese Classical). In `src/engine/game/session.ts`, `deal.ts` and `game.ts`, take the rule set from `getRuleSet(state.ruleSetId)` instead of the Chinese Classical import
- [X] T016 Replace direct `chineseClassical` imports with a rule set passed in or looked up: in `src/learning/engine/grade.hands.ts`, `grade.strategy.ts`, `grade.game.ts`, `grade.score.ts` and `answerKey.ts` (take `rules: RuleSet`, defaulting at the call site to `getRuleSet(lesson.ruleSet ?? 'chinese-classical')`), and in `src/ui/components/SetupStateView.tsx`, `src/ui/features/practice/PracticePage.tsx`, `src/ui/features/play/PlayPage.tsx` and `GameTablePage.tsx` (still Chinese Classical for now)
- [X] T017 Make `src/ui/components/ScoreBreakdownView.tsx` and `SettlementView.tsx` branch on `breakdown.unit`. The points path renders exactly as before; the faan path is a stub for now that renders lines with "N faan"
- [X] T018 Run Prettier, `npm run lint`, `npx tsc -b`, `npm test` (coverage gates), `npm run test:sim` and the full Playwright suite. Every count must match `baseline.md` (T003). Record the result in `baseline.md` under "After foundation"

**Checkpoint**: Two rule sets can now be expressed, and nothing has changed for Chinese Classical.

---

## Phase 3: Hong Kong Rules Reference (gate)

**Purpose**: Write the authoritative Hong Kong rules (FR-HK-002, 003, 004) and get them
approved. **No Hong Kong scoring, payment or rotation code until T024 is done.**

- [X] T019 Draft `docs/rules/hong-kong.md`, structured like `docs/rules/chinese-classical.md`. Cover: source and edition (named, with how it was checked); tiles, the wall and dead wall, the deal, flowers, turn order, claims and priority, Chow from the left, Kongs and robbing, the exhausted wall, head bump (HK-CLAIM-MULTIPLE-WIN), the minimum of 3 faan (HK-WIN-MINIMUM-FAAN), the limit of 10 (HK-LIMIT), every faan pattern from research.md R4 with its value and exclusions (one `{#HK-FAAN-…}` section each), limit hands, the half-shooter payment and the faan-to-base table (R5), dealer rotation and round wind (R6), and drawn hands. Every rule gets its own `HK-` id, even when it matches Chinese Classical
- [X] T020 Add at least 30 worked examples to `docs/rules/hong-kong.md` as `#### Example N: … {#HK-EX-n}`, in the same parsable format as the Chinese Classical examples. Cover: each faan pattern at least once; a below-minimum complete hand; a hand capped at 10; each limit hand; win on a discard, self-draw and robbing a Kong, each with full payments; a decomposition choice; a head-bump case; dealer stays and deal passes
- [X] T021 [P] Draft `docs/rules/comparison.md`: one row per difference (scoring unit, minimum, limit, patterns, payment, dealer, rotation, flowers), each citing both a `CC-` and an `HK-` anchor, plus a short "what stays the same" list
- [X] T022 Fill in `HK_RULES` in `src/engine/rules/ruleIds.ts` with every id in the draft. Make T005's coverage test pass for both documents
- [X] T023 Write a "Decisions for approval" list at the top of `docs/rules/hong-kong.md`: each choice where published tables differ (the faan-to-base figures, exclusions, the dead wall size, flower faan, dealer payments), with the chosen value and the alternative
- [X] T024 **Product owner approval**: present the document and the decisions list, apply the requested changes, and set the version line to "1.0 — Approved <date>". Stop and wait here; don't continue to Phase 4 without approval

**Checkpoint**: The approved Rules Reference is the source of truth for every task after this.

---

## Phase 4: User Story 1 — Choose the Hong Kong rules and play a hand (Priority: P1) 🎯 MVP

**Goal**: A learner picks Hong Kong at the Practice table and plays a full coached hand. A
below-minimum win is refused with an explanation. The end of the hand shows the faan and the
payments. The hand survives a reload, separately from a Chinese Classical hand.

**Independent Test**: quickstart.md HK-V2, HK-V3 and HK-V4. Choose Hong Kong at `/practice`,
try a 2-faan declaration (refused), win a hand, and check the breakdown against the Rules
Reference. Reload, switch to Chinese Classical and back, and both hands resume.

### Tests for User Story 1

- [X] T025 [P] [US1] Write `src/engine/rulesets/hong-kong/fixtures/worked-examples.ts` (each example from T020 as a hand plus its expected lines, faan, base and payments) and `src/engine/rulesets/hong-kong/docExamples.test.ts`, which parses `{#HK-EX-n}` sections and checks they match the fixtures one-to-one (HR-2)
- [X] T026 [P] [US1] Write `src/engine/rulesets/hong-kong/scoring.fixtures.test.ts` (HR-2, HR-9: ≤ 10 ms per win check, ≤ 1 ms per reading): `hongKong.scoreHand` reproduces every fixture's lines (with `ruleId`), `totalFaan`, `faan` (capped at 10), `limitApplied`, `finalScore` and `meetsMinimum` (HR-2). Add a timing test: for the authored hands with the most decompositions (for example a pure-suit hand with many Chows), the median of 20 runs of `evaluateWin` is ≤ 10 ms and ≤ 1 ms per decomposition (HR-9)
- [X] T027 [P] [US1] Write `src/engine/rulesets/hong-kong/settlement.test.ts`: every fixture's payments for a discard win (discarder 2 × base, others 1 × base), a self-draw (all three 2 × base) and robbing a Kong (the Kong maker 2 × base); deltas sum to 0; a drawn hand has no payments (HR-5)
- [X] T028 [P] [US1] Write `src/engine/game/minimumFaan.property.test.ts` (fast-check): for random complete hands under Hong Kong rules, `declareWin` is in `legalActions` **if and only if** `evaluateWin(...).breakdown.faan ≥ 3`; a refused win returns `HK-WIN-MINIMUM-FAAN` with `{ faan, minimum: 3 }` and leaves the state unchanged (HR-3)
- [X] T029 [P] [US1] Write `src/engine/ai/faanPlan.test.ts`: `faanOutlook` on authored hands (honor-Pung pairs, a dominant suit, All Pungs shape, an all-Chows shape, and a hand with no route); the beginner policy never claims a meld after which `bestReachable < 3` when a route existed before
- [X] T030 [P] [US1] Write `src/coach/hk.test.ts`: at a Hong Kong table the coach gives the faan outlook, the claim warning and the below-minimum refusal text from `hk.*` templates, and every message cites only `HK-` ids; Chinese Classical coaching output is unchanged (snapshot of the existing coach tests)
- [X] T031 [P] [US1] Write `tests/simulation/hk-hands.sim.test.ts`: 1,000 seeded Hong Kong hands with four computer players. No illegal action is accepted, no below-minimum win occurs, every hand ends in a valid win or a draw, the 144-tile invariant holds, and the win rate is recorded (HR-6). Use seeds 1–1000, and record the ready-hand conversion and draw rate for HR-8
- [X] T032 [P] [US1] Extend `src/persistence/persistence.test.ts` with HS-2 and HS-5: a Hong Kong and a Chinese Classical practice hand saved side by side each load from their own key; a `practice-hk` value whose `hand.ruleSetId` is `chinese-classical` is set aside as corrupt, with the reset notice
- [X] T033 [P] [US1] Write `tests/e2e/hk-practice.spec.ts` (HU-1, HU-2, HU-3): choose Hong Kong at `/practice?seed=<seed>&pace=instant`; the heading says "Hong Kong rules"; a below-minimum declaration on a seeded hand shows "complete, but only N faan; you need 3" and play continues; a seeded win shows the faan lines, total and payments; reload resumes; switching to Chinese Classical starts a Chinese Classical hand and switching back resumes the Hong Kong one; axe and 320 px checks on each state

### Implementation for User Story 1

- [X] T034 [P] [US1] Implement the faan patterns in `src/engine/rulesets/hong-kong/patterns.ts` as `FaanPattern[]` (data-model.md §2: `id`, `name { en, zh }`, `faan`, `ruleId`, `applies(ctx, decomposition)` returning the count, `excludes`), exactly as the approved Rules Reference lists them
- [X] T035 [P] [US1] Implement the limit hands in `src/engine/rulesets/hong-kong/limitHands.ts` as `LimitHandDefinition[]`, each worth the limit (10)
- [X] T036 [US1] Implement `scoreHand` in `src/engine/rulesets/hong-kong/scoring.ts`: check limit hands first; otherwise apply every pattern, drop the `excludes`, sum to `totalFaan`, cap at 10 into `faan`, and set `limitApplied`, `meetsMinimum = faan ≥ 3` and `finalScore` = base from the approved faan table. Fill `basePoints: 0`, `totalDoubles: 0`, `rawScore: finalScore`, `unit: 'faan'`. Choose the best decomposition by faan, then base (depends on T034, T035)
- [X] T037 [P] [US1] Implement `settle` (half-shooter) in `src/engine/rulesets/hong-kong/settlement.ts` and `dealerRotation` in `src/engine/rulesets/hong-kong/rotation.ts` (dealer stays on a dealer win or a draw; otherwise the deal passes), exactly per the approved Rules Reference
- [X] T038 [US1] Assemble `hongKong` in `src/engine/rulesets/hong-kong/index.ts` (`id: 'hong-kong'`, `displayName: 'Hong Kong Mahjong'`, `scoringUnit: 'faan'`, `minimumToWin: 3`, `limit: 10`, `startingScore: 0`, `ruleIds: HK_RULES`, `rulesDocument: 'docs/rules/hong-kong.md'`, claim settings per the reference, `scoreLoser: () => 0`) and register it in `src/engine/rules/registry.ts`. Make T025–T028 pass (depends on T036, T037)
- [X] T039 [US1] Implement `faanOutlook(hand, seat, rules)` in `src/engine/ai/faanPlan.ts`, returning `{ bestReachable, routes: { patternId, faan }[] }`. Use it in `src/engine/ai/beginnerPolicy.ts` only when `rules.minimumToWin > 0`: prefer discards that keep a route to the minimum, and decline Pung or Chow claims that leave none. Make T029 and T031 pass, and check the policy stays ≤ 10 ms per decision
- [X] T040 [US1] Add the Hong Kong coach templates (`hk.outlook`, `hk.claimWarning`, `hk.belowMinimum`, pattern-naming hints) to `src/coach/templates/en.ts`, and choose them in `src/coach/moments.ts`, `hint.ts` and `whyIllegal.ts` when `rules.scoringUnit === 'faan'`. Every message cites `HK-` ids. Make T030 pass
- [X] T041 [US1] Persistence in `src/persistence/storage.ts`, `stores.ts` and `validators.ts`: add `StorageKey` values `'practice-hk' | 'game-hk'`; `practiceStore(adapter, ruleSet = 'chinese-classical')` and `gameStore(adapter, ruleSet = 'chinese-classical')` choose the key; `sanitizeHandState` accepts both ids and a store rejects a value whose rule set doesn't match its key (S-3); settings gain the optional `ruleSets: { practice: RuleSetId; play: RuleSetId }`, where unknown values are dropped and missing means Chinese Classical. Make T007 and T032 pass
- [X] T042 [US1] Provide one practice store per rule set in `src/app/providers/PracticeStoreProvider.tsx` and expose the saved `ruleSets.practice` choice through `src/app/providers/SettingsProvider.tsx`
- [X] T043 [P] [US1] Build `<RuleSetChoice>` in `src/ui/components/RuleSetChoice.tsx`: a radio group labelled "Rules" with options from `RULE_SETS`; while a hand is in progress, it is disabled and reads "Applies to your next hand". Add a unit test in `src/ui/components/RuleSetChoice.test.tsx`
- [X] T044 [US1] Wire Practice in `src/ui/features/practice/PracticePage.tsx`, `usePracticeSession.ts` and `sessionLogic.ts`: show `<RuleSetChoice>` before a hand and in the "new hand" choice; deal with `getRuleSet(choice)`; resume the chosen rule set's own saved hand; the table heading reads "Practice table · Hong Kong rules" (FR-HK-016)
- [X] T045 [US1] Finish the faan path in `src/ui/components/ScoreBreakdownView.tsx` and `SettlementView.tsx`, and in `src/ui/features/practice/HandOutcomePanel.tsx`: one line per pattern with its faan and a "Why?" link; the total; "capped at 10" when limited; "minimum 3 met"; payments with the reason ("discarded the winning tile: pays double"). Add unit tests beside each. Make T033 pass
- [X] T046 [US1] Add the lazy route `/rules/hong-kong` in `src/app/routes.tsx`, rendering `docs/rules/hong-kong.md?raw` with the existing `src/ui/features/rules/RulesPage.tsx` (the document passed as a prop) and resolving `{#HK-…}` anchors in `renderRules.tsx`. Make "Why?" links at a Hong Kong table open `/rules/hong-kong#HK-…` in `src/ui/components/CoachPanel.tsx` and the score views. Add a step to T033 that follows a "Why?" link and lands on an `HK-` section

**Checkpoint**: US1 works on its own: a complete, coached Hong Kong practice hand with correct
faan and payments, saved separately. Run the Phase 2 gates again; feature 001 counts unchanged.

---

## Phase 5: User Story 2 — Learn what Hong Kong does differently (Priority: P1)

**Goal**: A six-lesson Hong Kong module that unlocks after Modules 1–6, teaches only the
differences, and doesn't change Chinese Classical completion.

**Independent Test**: quickstart.md HK-V5. Without m1–m6 done, the module is locked with the
reason. With `?unlock=all`, complete all six lessons including a wrong faan count (the feedback
names the missed pattern); the dashboard's Chinese Classical status is unchanged.

### Tests for User Story 2

- [X] T047 [P] [US2] Extend `src/learning/content/lint.test.ts`: L-7 under the lesson's rule set; amended L-8 ("Hong Kong" also allowed in lessons with `ruleSet: 'hong-kong'`); L-10 (a lesson cites only its own variant's rule ids and terms); L-11 (every glossary term with `variant: 'hong-kong'` has `zh` and is introduced in a Hong Kong lesson); L-9 still applies to the `hk` module
- [X] T048 [P] [US2] Write `src/learning/engine/grade.faan.test.ts` for `countFaan`: correct only when the patterns and the capped total both match the engine; feedback names the first missing pattern with its faan, else the first wrongly chosen pattern, else the correct sum. Add `handComplete` with `checkMinimum` cases to `grade.hands.test.ts` ("complete, but only N faan")
- [X] T049 [P] [US2] Extend `src/learning/engine/progression.test.ts`: the `hk` module is locked until each of m1–m6 is completed or tested out; "curriculum complete" and the dashboard's next step consider only `track: 'core'`; `reconcile` adds the `hk` lessons as not started and leaves existing records unchanged. Add a test that `answerKey` and every grader use `lesson.ruleSet` (default Chinese Classical) and ignore `settings.ruleSets`
- [X] T050 [P] [US2] Write `tests/e2e/hk-module.spec.ts` (HU-4): locked state and its explanation on `/learn`; with `?unlock=all`, complete lessons 1–6 (a wrong faan count first, then a right one; a below-minimum "valid win or not" hand); after passing, the Chinese Classical completion figures are unchanged; axe and 320 px on each lesson state; keyboard-only completion of the `countFaan` exercise on desktop Chromium. Also: with Practice set to Hong Kong, an M6 lesson whose hand is complete but under 3 faan is still graded as a win (spec edge case: lessons outside the module stay Chinese Classical)

### Implementation for User Story 2

- [X] T051 [US2] Extend `src/learning/content/types.ts` per data-model.md §4: `ModuleId` adds `'hk'`; `ModuleMeta` gains `track: 'core' | 'hong-kong'` (default `core`) and `requires?: ModuleId[]`; `Lesson` gains `ruleSet?: RuleSetId` (default `chinese-classical`); a new `CountFaanExercise` (`kind: 'countFaan'`, `prompt`, `hand` with concealed kinds, `melds`, `bonus`, `winBy`, `seatWind`, `roundWind`, `expected: { patterns: string[]; faan: number }`, `hints`, `successText`); `handComplete` gains `checkMinimum?: boolean`; `GlossaryTerm` gains `variant?: RuleSetId`
- [X] T052 [US2] Implement `gradeCountFaan` in `src/learning/engine/grade.faan.ts`, register it in `src/learning/engine/graders.ts` and `answerKey.ts`, and add `checkMinimum` to the `handComplete` grader in `grade.hands.ts`. Every grader takes the rule set from the lesson. Make T048 pass
- [X] T053 [US2] Update `src/learning/engine/progression.ts` for `requires` and `track`, and `src/learning/content/curriculum.ts` to bump `version` to `2027.1.0`. Make T049 pass
- [X] T054 [P] [US2] Build `<CountFaanExercise>` in `src/ui/features/exercises/CountFaanExercise.tsx`: the hand, selectable pattern chips (`aria-pressed`), a number field for the total and a Check button, feedback through `FeedbackBanner`; keyboard-only and 320 px. Register it in `registry.tsx` and add `CountFaanExercise.test.tsx`
- [X] T055 [US2] Add the Hong Kong glossary terms (faan, minimum faan, limit, half-shooter, every pattern name), each with `variant: 'hong-kong'` and `zh`, in `src/learning/content/glossary.ts`
- [X] T056 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l1-same-game-new-scoring.ts` (id `hk-l1-same-game-new-scoring`) (contracts/learning-content-hk.md, order 1): a same/different step, faan, the minimum of 3 and the limit of 10; exercise `handComplete` with `checkMinimum`; 5-question check
- [X] T057 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l2-everyday-faan.ts` (id `hk-l2-everyday-faan`)`: self-drawn, concealed, All Chows, flowers, honor Pungs; exercise `countFaan`; 5-question check
- [X] T058 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l3-big-patterns.ts` (id `hk-l3-big-patterns`)`: All Pungs, mixed and pure one suit, Dragons and Winds; exercise `countFaan`; 5-question check
- [X] T059 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l4-limit-hands.ts` (id `hk-l4-limit-hands`)`: the limit hands and the cap; exercise `handComplete` with `checkMinimum`; 5-question check
- [X] T060 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l5-who-pays.ts` (id `hk-l5-who-pays`)`: half-shooter, self-draw and the payment table; exercise `computeScore` (payments); 5-question check
- [X] T061 [P] [US2] Write lesson `src/learning/content/hk-hong-kong/l6-dealer-and-claims.ts` (id `hk-l6-dealer-and-claims`)`: rotation, head bump, aiming for faan when claiming; exercise `chooseDiscard`; 5-question check
- [X] T062 [US2] Assemble `src/learning/content/hk-hong-kong/index.ts` (`id: 'hk'`, title "Hong Kong Mahjong", `track: 'hong-kong'`, `requires: ['m1','m2','m3','m4','m5','m6']`, the six lessons, a 10-question `testOut`) and add it to `src/learning/content/curriculum.ts` and `coverage-map.ts`. Make T047 pass
- [X] T063 [US2] Show the module on `/learn` under "Other rule sets" in `src/ui/features/curriculum/CurriculumPage.tsx`, with its lock status and "Finish Modules 1–6 to unlock" (or tested out); keep the dashboard's Chinese Classical progress unchanged in `src/ui/features/dashboard/`. Make T050 pass

**Checkpoint**: US2 works on its own (with `?unlock=all` it doesn't depend on US1's UI).
Content lint, graders and the module journey all pass.

---

## Phase 6: User Story 3 — Play a full Hong Kong game (Priority: P2)

**Goal**: Full Hong Kong games against three computer players, with half-shooter payments,
running totals, Hong Kong rotation and final standings, saved separately.

**Independent Test**: quickstart.md HK-V6 and HK-V7. Play an East-round Hong Kong game at instant
pace, with a reload between hands; payments per hand, the dealer staying after a dealer win or a
draw, and final standings.

### Tests for User Story 3

- [X] T064 [P] [US3] Write `tests/simulation/hk-games.sim.test.ts`: 100 seeded Hong Kong games. Running totals always equal the sum of the payments, starting at 0; the dealer and round wind follow HK-ROTATION; no illegal action (HR-7). Compare the Hong Kong ready-hand conversion from T031 with the Chinese Classical baseline from T003: it must be at least as high, and at most 35% of Hong Kong hands may be drawn (HR-8, FR-HK-018)
- [X] T065 [P] [US3] Extend `src/persistence/persistence.test.ts`: a Hong Kong game and a Chinese Classical game saved together each resume from `game-hk` and `game`; `settings.ruleSets.play` survives a reload (HS-2, HS-3)
- [X] T066 [P] [US3] Write `tests/e2e/hk-play.spec.ts`: at `/play`, choose Hong Kong and East round only, at `?seed=<seed>&pace=instant`; the between-hands screen shows the faan, payments and totals; after a draw the dealer stays; reload between hands resumes; a Chinese Classical game started meanwhile is listed separately and resumes; final standings; axe and 320 px; while a game is open, the rule choice is locked with "Applies to your next game"

### Implementation for User Story 3

- [X] T067 [US3] Provide one game store per rule set in `src/app/providers/GameStoreProvider.tsx`, and set `Game.ruleSetId` when a game starts in `src/engine/game/game.ts`
- [X] T068 [US3] Add `<RuleSetChoice>` to `src/ui/features/play/PlayPage.tsx` (saved as `ruleSets.play`), listing a resumable game per rule set; open `/play/game?rules=hong-kong` (or the saved choice) in `GameTablePage.tsx` and `useGameSession.ts`. While a game is open at the game table the choice is locked and reads "Applies to your next game"; each rule set's saved game has its own Resume button
- [X] T069 [US3] Show Hong Kong results in `src/ui/features/play/BetweenHandsScreen.tsx`, `ScoresStrip.tsx` and `FinalStandings.tsx`: faan breakdown, half-shooter payments, running totals from 0, the rule set named in the heading. Make T064–T066 pass

**Checkpoint**: US3 works on its own, on top of US1's rule set.

---

## Phase 7: User Story 4 — Read and compare the rules (Priority: P3)

**Goal**: A rules chooser, the Chinese Classical page at its own route, a comparison page, and
variant side notes that point to them. (`/rules/hong-kong` arrives with US1.)

**Independent Test**: quickstart.md HK-V8 and HK-V9. Open `/rules`, `/rules/hong-kong` and
`/rules/compare`; follow a comparison citation; open "Why?" from a Hong Kong table and land on
an `HK-` section.

### Tests for User Story 4

- [X] T070 [P] [US4] Add lint L-12 to `src/learning/content/lint.test.ts` (or `src/engine/rules/ruleIds.test.ts`): every rule id cited in `docs/rules/comparison.md` has a section in the matching document
- [X] T071 [P] [US4] Write `tests/e2e/hk-rules.spec.ts` (HU-5): `/rules` links to both references and the comparison; `/rules#CC-…` still lands on the Chinese Classical section; `/rules/hong-kong` and `/rules/compare` render with contents; a comparison citation opens the right anchor; "Why?" at a Hong Kong practice table opens `/rules/hong-kong#HK-…`; axe, keyboard and 320 px. Extend `src/ui/features/rules/RulesPage.test.tsx` for the chooser; the M1 L1 side note links to `/rules/hong-kong` and `/rules/compare`

### Implementation for User Story 4

- [X] T072 [US4] Add lazy routes `/rules/chinese-classical` and `/rules/compare` in `src/app/routes.tsx` (`/rules/hong-kong` exists from T046); turn `/rules` into the chooser, redirecting a `#CC-…` hash to `/rules/chinese-classical` with the hash kept
- [X] T073 [US4] Make `src/ui/features/rules/RulesPage.tsx` take the document (Chinese Classical, Hong Kong or comparison) from the route, loading each `?raw` Markdown lazily; `renderRules.tsx` resolves `{#HK-…}` and `{#CC-…}` anchors and comparison citations. Make T070 and T071 pass
- [X] T074 [US4] Rewrite the variant side notes so they are true now that Hong Kong is offered (constitution Article II, FR-HK-020): the `variant-aside` in `src/learning/content/m1-introduction/l1-what-is-mahjong.ts` (Hong Kong is available as a separate module after Modules 1–6, with links to `/rules/hong-kong` and `/rules/compare`; Riichi and American stay "not used in this course"), the Hong Kong line in the variants aside of `docs/rules/chinese-classical.md`, and the aside heading in `src/ui/features/rules/RulesPage.tsx`. Keep the text inside a `variant-aside` so L-8 holds, and update any test snapshot of that text

**Checkpoint**: All four stories work on their own.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T075 [P] Extend `tests/e2e/a11y.spec.ts`, `responsive.spec.ts` and `keyboard-journey.spec.ts` with the new routes and states: the Hong Kong practice table, the below-minimum refusal, the faan breakdown, the module lessons, `countFaan`, the Play choice and the rules pages (HU-6, SC-HK-008)
- [X] T076 [P] Extend `tests/e2e/offline.spec.ts` (open a Hong Kong lesson and a Hong Kong practice hand offline) and `tests/e2e/no-network.spec.ts` (a Hong Kong journey makes no outside request; add `ruleSetId`, `ruleSets`, `practice`, `play`, `unit`, `faan`, `totalFaan` and `meetsMinimum` to the allow-lists) (HU-7, HS-4)
- [X] T077 [P] Write `docs/rules/content-review-hk.md`: review every Hong Kong lesson, glossary entry, coach template and the comparison page against the approved `docs/rules/hong-kong.md`, plus a cross-variant check (no Chinese Classical rule, term or score in Hong Kong content, and the reverse) (R14, SC-HK-004). Leave the sign-off line for the product owner
- [X] T078 [P] Add a Hong Kong addendum to `docs/usability/protocol.md` for SC-HK-005 and SC-HK-006: a 10-hand "valid win or not" set with verdicts from the engine (including below-minimum hands), 5 faan-counting hands and a Hong Kong practice hand, with thresholds and a results table
- [X] T079 [P] Update `README.md` (two rule sets, the Hong Kong module, the rules pages) and `scripts/check-bundle-size.mjs` (report whether the Hong Kong rule set and lesson code are in the initial chunk set; they are, and the owner accepted it, research R13 amended 2026-12-30); confirm the initial route stays ≤ 250 KB gzip
- [X] T080 Run full validation: Prettier, lint, typecheck, `npm test` (coverage gates), `npm run test:sim` (HK-V7), build with the bundle check, and the full Playwright suite on all 7 projects. Compare feature 001's counts with `baseline.md` (HK-V1). Write `specs/002-hong-kong-rules/validation-report.md` covering HK-V1 to HK-V10
- [ ] T081 Run the Hong Kong usability sessions in the `docs/usability/protocol.md` addendum (tasks HK-A to HK-C, Appendices C and D) and record the results for SC-HK-005 and SC-HK-006 in `docs/usability/results-<date>.md` (human checkpoint, like feature 001's T188)

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: none. T002 must run before any Phase 2 change.
- **Foundation (Phase 2)**: after Setup; blocks everything after it.
- **Rules Reference (Phase 3)**: after Phase 2 (T022 needs the split id tables). **T024
  (approval) blocks Phases 4–7.**
- **US1 (Phase 4)**: after T024.
- **US2 (Phase 5)**: after T024 and US1's engine tasks (T034–T038, since lessons are graded by the
  Hong Kong rule set). It does not need US1's UI (T042–T046).
- **US3 (Phase 6)**: after US1 (uses its rule set, persistence and score views).
- **US4 (Phase 7)**: after T024 and T046 (which adds `/rules/hong-kong`); otherwise independent.
- **Polish (Phase 8)**: after the stories being shipped.
- **T081 (human checkpoint)**: after T078 and a release build. It cannot be automated: the
  product owner runs the sessions with participants.

### Within each story

Tests first (they must fail), then patterns and data, then scoring, then integration and UI.
Tasks on the same file run in sequence.

### Parallel opportunities

- Phase 1: T002 and T003.
- Phase 2: tests T004–T007 together.
- Phase 3: T021 alongside T019 and T020.
- US1: tests T025–T033 together; T034, T035 and T037 together; T043 alongside T039–T042.
- US2: T047–T050 together; the six lessons T056–T061 together once T051 and T055 are done; T054
  alongside them.
- US3: T064–T066 together.
- US4: T070 and T071 together.
- Polish: T075–T079 together.

## Parallel Example: User Story 1

```text
# Tests first, together:
T025 worked-example fixtures + doc parser
T026 scoring fixtures test
T027 settlement test
T028 minimum-faan property test
T029 faanPlan test
T030 coach test
T031 1,000-hand simulation
T032 persistence HS-2/HS-5
T033 hk-practice end-to-end

# Then, together:
T034 patterns.ts   T035 limitHands.ts   T037 settlement.ts + rotation.ts
```

## Parallel Example: User Story 2

```text
# After T051 (types) and T055 (glossary):
T056 hk-l1   T057 hk-l2   T058 hk-l3   T059 hk-l4   T060 hk-l5   T061 hk-l6   T054 CountFaanExercise
```

## Implementation Strategy

### MVP first

1. Phases 1 and 2. Prove Chinese Classical is unchanged (T018).
2. Phase 3. **Stop for approval of the Rules Reference.**
3. Phase 4 (US1). Validate HK-V2 to HK-V4. This is the MVP: Hong Kong at the Practice table.

### Incremental delivery

4. US2: the module (P1). Together with US1 this completes the P1 scope.
5. US3: full games (P2).
6. US4: rules pages (P3).
7. Polish and the full validation report.

Each story is committed and validated on its own; feature 001's suite runs at every checkpoint.
