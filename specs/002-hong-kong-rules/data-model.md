# Data Model: Hong Kong Mahjong Rule Set

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md)

This document lists the entities this feature adds and the fields it adds to feature 001's
entities ([../001-mahjong-learning-platform/data-model.md](../001-mahjong-learning-platform/data-model.md)).
Every change is additive. Existing stored data and Chinese Classical results are unchanged
(SC-HK-007).

## 1. Rule set

### RuleSetId (new)

`'chinese-classical' | 'hong-kong'`. Recorded on every hand and game, and used as the key of
every rule-set choice.

### RuleSet (changed)

| Field | Type | Chinese Classical | Hong Kong | Notes |
|-------|------|-------------------|-----------|-------|
| `id` | `RuleSetId` | `chinese-classical` | `hong-kong` | Was a single literal |
| `displayName` | string | Chinese Classical Mahjong | Hong Kong Mahjong | Shown on tables and screens |
| `scoringUnit` | `'points' \| 'faan'` | `points` | `faan` | **New** |
| `minimumToWin` | number | 0 | 3 | **New**. In the scoring unit; checked by `evaluateWin` |
| `limit` | number | 1,000 points (CC-LIMIT) | 10 faan | Existing field; its meaning follows `scoringUnit` |
| `ruleIds` | `RuleIdTable` | `CC_RULES` | `HK_RULES` | **New**. The shared engine asks here for the id to cite |
| `rulesDocument` | string | `docs/rules/chinese-classical.md` | `docs/rules/hong-kong.md` | **New**. Used for "Why?" links and the id-coverage test |
| `claimPriority` | as before | win > pung/kong > chow | the same | Hong Kong: HK-CLAIM-PRIORITY |
| `chowFromPreviousSeatOnly` | `true` | true | true | |
| `multipleWinResolution` | `'nextInTurnOrder'` | yes | yes (head bump, FR-HK-006) | |
| `allowRobbingKong` | boolean | true | true | |
| `deadWallSize` | number | 14 | 14 (draft, to be confirmed, R6) | |
| `startingScore` | number | 2,000 (CC-SCORE-START) | 0 | |
| `scoreHand(ctx)` | → `ScoreBreakdown` | points × doubles | faan patterns → base | |
| `scoreLoser(hand)` | → number | loser's own score | always 0 (no loser settlement) | |
| `settle(win, breakdown)` | → `Settlement` | full settlement | half-shooter (R5) | |
| `dealerRotation(dealer, outcome)` | → stays or passes | Chinese Classical rule | stays on a dealer win or a draw (R6) | |

**Validation**:
- `minimumToWin ≥ 0` and `≤ limit`;
- every id in `ruleIds` has a `{#ID}` section in `rulesDocument` (R-7);
- no id in `HK_RULES` starts with `CC-`, and the reverse.

### RuleIdTable (new)

A record from symbolic name to id, for example `CLAIM_CHOW_FROM_LEFT → 'HK-CLAIM-CHOW-FROM-LEFT'`.
Both tables have the same keys for the shared mechanics. Each may add keys of its own, such as
Hong Kong's `FAAN_*` pattern ids. `WIN_MINIMUM_FAAN` is an **optional** key: it must be present
when `minimumToWin > 0`, and the minimum check never runs otherwise.

## 2. Scoring

### ScoreLine (changed)

Adds `faan?: number`. A faan line has `faan` and `ruleId`, and has no `points` or `doubles`.

### ScoreBreakdown (changed)

| Field | Type | Notes |
|-------|------|-------|
| `unit` | `'points' \| 'faan'` | **New**. Chinese Classical breakdowns are `points` and otherwise unchanged |
| `totalFaan` | number? | **New**, faan only: the sum of lines before the limit |
| `faan` | number? | **New**, faan only: after the limit cap (`min(totalFaan, limit)`; a limit hand is `limit`) |
| `meetsMinimum` | boolean | **New**. `faan ≥ minimumToWin`, or always true for points |
| `limitApplied` | boolean | Existing |
| `finalScore` | number | Existing. For faan, the **base payment** from the faan table for `faan` |
| `lines`, `decompositionUsed` | | Existing |

The fields `basePoints`, `totalDoubles` and `rawScore` stay. For faan they are 0, 0 and
`finalScore`, so the existing consumers keep working.

### FaanPattern (new, Hong Kong rule set only)

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | For example `allPungs` |
| `name` | `{ en: string; zh: string }` | For example All Pungs / 對對糊 |
| `faan` | number | Its value; limit hands use the limit |
| `ruleId` | `RuleId` | `HK-FAAN-…` |
| `applies(ctx, decomposition)` | → number of times it applies | 0 when absent (for example, Dragon Pungs count each) |
| `excludes` | `string[]` | Patterns it replaces, such as Pure one suit replacing Mixed one suit |

Evaluation order: limit hands first (they short-circuit to the limit). Then every pattern is
applied, the `excludes` are removed, the total is summed and capped. The best decomposition is
chosen by faan, then by base payment.

### Payment / Settlement (unchanged shapes)

Hong Kong fills `payments` by half-shooter (R5):

| How the hand was won | Discarder or Kong maker | Each other loser |
|----------------------|-------------------------|------------------|
| On a discard | 2 × base | 1 × base |
| Robbing a Kong | 2 × base (the Kong maker) | 1 × base |
| Self-draw | n/a | 2 × base each |

`deltas` sums to 0. A drawn hand settles with no payments.

### WinEvaluation (new)

Returned by `evaluateWin(state, seat, winBy, winningTile, rules)`:

`{ complete: boolean; breakdown?: ScoreBreakdown; meetsMinimum: boolean }`.

`breakdown` is present when `complete` is true. Win legality is
`complete && meetsMinimum` (R2).

## 3. Game state (changed)

- `HandState.ruleSetId: RuleSetId`. Existing saves hold `'chinese-classical'`, which is still
  valid.
- `Game.ruleSetId: RuleSetId` (**new**, optional). If it is missing, the game is Chinese
  Classical (old saves).
- `HandOutcome` for a win stores the scored breakdown as before. Its `unit` tells the UI how to
  show it.

**State transitions**: unchanged, except that `declareWin` and `claim: 'win'` are refused with
`HK-WIN-MINIMUM-FAAN { faan, minimum }` when `meetsMinimum` is false. The phase and turn stay the
same (as with any refused action).

## 4. Learning content (changed)

| Entity | Change |
|--------|--------|
| `ModuleId` | Adds `'hk'` |
| `ModuleMeta` / `Module` | Adds `track: 'core' \| 'hong-kong'` (default `core`) and `requires?: ModuleId[]` (the `hk` module requires `m1`–`m6`) |
| `Lesson` | Adds `ruleSet?: RuleSetId` (default `chinese-classical`). Graders, `answerKey`, demonstrations and table states use it |
| `Exercise` | Adds the kind `countFaan` (below). `handComplete` gains `checkMinimum?: boolean` ("valid win or not") |
| `GlossaryTerm` | Adds `variant?: RuleSetId`. Hong Kong terms set it, and their `zh` is required |
| `Curriculum.version` | `2027.1.0` |

### CountFaanExercise (new)

| Field | Type | Notes |
|-------|------|-------|
| `kind` | `'countFaan'` | |
| `prompt` | string | |
| `hand` | concealed kinds, plus `melds`, `bonus`, `winBy`, `seatWind`, `roundWind` | Everything the faan depend on |
| `expected` | `{ patterns: string[]; faan: number }` | Must equal the engine's (L-7) |
| `hints`, `successText` | as for the other kinds | |

Grading takes two steps:
1. The learner picks the patterns from a list.
2. The learner enters the total.

The feedback names the first missed or wrongly picked pattern, with its value (US2-3).

### Progress rules

- A module with `requires` is locked until each required module is completed or tested out.
- "Curriculum complete" and the dashboard's next step consider only `track: 'core'`.
- `reconcile` adds the `hk` module's lessons as not started and never changes existing records.

**Validation (content lint)**:
- L-7 per rule set;
- **L-10**: a lesson's `ruleRefs`, its exercise answers and its term links use only its own
  variant's rule ids and terms;
- **L-11**: Hong Kong terms have `variant: 'hong-kong'` and `zh`.

## 5. Persistence (changed)

| Key | Holds | Notes |
|-----|-------|-------|
| `progress` | `LearnerProgress` | Unchanged. `modulesTestedOut` accepts `'hk'` |
| `settings` | `Settings` | Adds `ruleSets?: { practice: RuleSetId; play: RuleSetId }`. Missing means Chinese Classical |
| `practice` | Chinese Classical practice hand | Unchanged |
| `game` | Chinese Classical game | Unchanged |
| `practice-hk` | Hong Kong `PracticeSession` | **New**. `hand.ruleSetId` must be `hong-kong` |
| `game-hk` | Hong Kong `GameSnapshot` | **New**. `game.ruleSetId` must be `hong-kong` |

Validators copy only documented fields (S-5). The no-network test's allow-list gains `ruleSetId`,
`ruleSets`, `practice` and `play` (as settings fields), `unit`, `faan`, `totalFaan` and
`meetsMinimum`.

## 6. Relationships

```text
RuleSet ──has──> RuleIdTable, FaanPattern[] (Hong Kong), LimitHandDefinition[]
HandState / Game ──ruleSetId──> RuleSet
Lesson ──ruleSet──> RuleSet           (default Chinese Classical)
Module(hk) ──requires──> Module(m1…m6)
Settings.ruleSets ──selects──> RuleSet for Practice and Play
Practice key / Game key ──per RuleSetId──> PracticeSession / GameSnapshot
```
