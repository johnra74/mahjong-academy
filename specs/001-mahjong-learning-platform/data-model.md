# Phase 1 Data Model: Mahjong Academy Learning Platform

**Feature**: [spec.md](./spec.md) | **Research**: [research.md](./research.md) | **Date**: 2026-12-28

These entities come from the spec's Key Entities section. Types are given in TypeScript notation
for precision only; the exact interfaces are in [contracts/](./contracts/). Every engine entity is
**plain, serialisable data**: no classes, no functions, and no references to the UI.

---

## 1. Tile domain (`domain/tiles`)

### TileKind (42 values, the single source of truth, FR-008)

| Field | Type | Notes |
|-------|------|-------|
| `id` | `TileKindId` | Readable, unique id: `char-1…9`, `bam-1…9`, `dot-1…9`, `wind-east/south/west/north`, `dragon-red/green/white`, `flower-plum/orchid/chrysanthemum/bamboo`, `season-spring/summer/autumn/winter`. |
| `category` | `'suit' \| 'honor' \| 'bonus'` | |
| `suit` | `'characters' \| 'bamboo' \| 'dots'` (suit tiles only) | |
| `rank` | `1…9` (suit tiles only) | |
| `honorType` | `'wind' \| 'dragon'` (honor tiles only) | |
| `bonusType` | `'flower' \| 'season'` (bonus tiles only) | |
| `seatNumber` | `1…4` (bonus tiles only) | Matches the seat East, South, West, North (the player's own Flower or Season). |
| `nameEn` / `nameZh` | `string` | For example "Five of Dots" / "五筒"; "Red Dragon" / "紅中". |
| `copies` | `4 \| 1` | Four for suit and honor tiles, one for each bonus tile. |
| `isTerminal` / `isSimple` | derived | Ranks 1 and 9 are terminals; ranks 2–8 are simples. |
| `description` | `string` | Plain-English purpose, shown in the tile detail panel (US1 scenario 2). |

**Validation (tested, SC-003)**: exactly 42 kinds; Σ copies = 144; 108 suit, 16 wind, 12 dragon,
4 flower, 4 season; every id unique; every `nameZh` is drawn with the subset font's glyphs.

### Tile (144 instances)

`{ id: TileId /* "dot-5#2" */, kind: TileKindId, copy: 0…3 }`. These are created only by
`createTileSet()` and never by hand.

**Standard sort order (FR-011)**: Characters, Bamboo, Dots (by rank), then Winds (E, S, W, N),
then Dragons (Red, Green, White). Bonus tiles are kept apart (Flowers, then Seasons).

---

## 2. Rules (`engine/rules`, `engine/rulesets/chinese-classical`)

### Meld (a set)

| Field | Type | Rule |
|-------|------|------|
| `type` | `'pair' \| 'chow' \| 'pung' \| 'kong'` | |
| `tiles` | `TileId[]` | Pair has 2 tiles, Chow and Pung 3, Kong 4. |
| `concealed` | `boolean` | A Kong declared from a concealed hand is concealed. |
| `kongKind` | `'concealed' \| 'claimed' \| 'added'` (Kongs only) | `added` means a Pung upgraded to a Kong (robbing the Kong is possible on this). |
| `claimedFrom` | `Seat` (exposed melds only) | A claimed Chow must come from the previous seat (FR-028). |

**Validation**: Pairs, Pungs and Kongs are all the same kind. A Chow is three consecutive ranks of
one suit, does not wrap around, and contains no honor or bonus tiles. Bonus tiles never form a
meld (FR-022).

### HandAnalysis (derived, never stored)

`{ complete: boolean, decompositions: Decomposition[], waits?: { kinds: TileKindId[], type: 'single' | 'multiple' } }`.
A `Decomposition` is a list of four melds plus a pair, or a named limit hand.

### RuleViolation

`{ ruleId: RuleId, params?: Record<string, string> }`. Every `ruleId` names a section of
`docs/rules/chinese-classical.md`. Explanations are generated from it (FR-031).

### ScoreBreakdown (FR-041)

| Field | Type | Notes |
|-------|------|-------|
| `lines` | `{ element: ScoringElementId, label: string, points?: number, doubles?: number, ruleId: RuleId }[]` | One line per meld, pair, bonus tile or pattern. |
| `basePoints` | `number` | Sum of the `points` values. |
| `totalDoubles` | `number` | Sum of the `doubles` values. |
| `rawScore` | `number` | `basePoints × 2^totalDoubles`. |
| `limitApplied` | `boolean` | |
| `finalScore` | `number` | `min(rawScore, limit)`, or the limit itself for a limit hand. |
| `decompositionUsed` | `Decomposition` | The highest-scoring valid decomposition. |

### Settlement

`{ payments: { from: Seat, to: Seat, amount: number }[], deltas: Record<Seat, number> }`. The
deltas always sum to 0. Every payment involving East (the dealer) is doubled. The losers settle
among themselves (FR-003).

---

## 3. Game (`engine/game`)

### Seat / Player

`Seat = 'east' | 'south' | 'west' | 'north'` (the seat wind). This is the turn order (play goes
counter-clockwise).

| Field | Type |
|-------|------|
| `seat` | `Seat` |
| `controller` | `'human' \| 'computer'` |
| `concealed` | `TileId[]` |
| `melds` | `Meld[]` |
| `bonus` | `TileId[]` |
| `discards` | `TileId[]` (in order; a claimed discard is marked as taken) |

### Wall

`{ live: TileId[], loose: TileId[] /* the replacement-tile section */, seed: number }`. The
displayed count is `live.length`, which is never negative.

### HandState (one deal; the spec's "Hand Record")

| Field | Type | Notes |
|-------|------|-------|
| `ruleSetId` | `'chinese-classical'` | |
| `roundWind` | `Seat` | |
| `dealer` | `Seat` | |
| `players` | `Record<Seat, Player>` | |
| `wall` | `Wall` | |
| `turn` | `Seat` | |
| `phase` | `HandPhase` | See below. |
| `lastDiscard` | `{ tile: TileId, by: Seat }` (optional) | |
| `pendingClaims` | `Partial<Record<Seat, ClaimDecision>>` | |
| `history` | `GameAction[]` | Used for replay, the coach and explanations. |
| `outcome` | `HandOutcome` (optional) | |

**HandPhase state machine**

```text
dealing ──► replacingBonus ──► awaitingDraw* ──draw──► awaitingAction
                                   ▲                    │ declare kong ─► (replacement draw) ─► awaitingAction
                                   │                    │ declare win ──► ended(win)
                                   │                    └ discard ──────► awaitingClaims
                                   │                                           │ all pass ──────────► awaitingDraw (next seat)
                                   │                                           │ chow/pung claimed ─► awaitingAction (claimer, no draw)
                                   │                                           │ kong claimed ──────► replacement draw ─► awaitingAction
                                   │                                           └ win claimed ───────► ended(win)
                                   └──────────────────────────────── wall empty on draw ──────────────► ended(draw)
* The dealer's first turn starts in awaitingAction (14 tiles, no draw).
  Adding to a Pung opens a brief "robbing" claim window before the replacement draw.
```

**Invariants (property-tested)**:
- Every one of the 144 tiles is in exactly one place: the wall, a hand, a meld, bonus tiles or
  discards.
- A player's tile count is 13 + the number of Kongs, plus 1 while in `awaitingAction`.
- A claim is only accepted while in `awaitingClaims`.
- Claims resolve in priority order: win > Pung/Kong > Chow. When two players claim a win, the next
  in turn order after the discarder takes it.

### GameAction (a discriminated union; see contracts)

`draw | discard | declareKong | addToPung | claim(chow|pung|kong|win, tiles) | pass | declareWin`.
Every action names its `seat`.

### HandOutcome

`{ type: 'win', winner: Seat, by: 'selfDraw' | 'discard' | 'robbingKong', from?: Seat, breakdown: ScoreBreakdown, settlement: Settlement }`
or `{ type: 'draw', reason: 'wallExhausted' }`.

### Game (multi-hand; FR-037 and FR-037a)

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | |
| `length` | `'full' \| 'eastOnly'` | |
| `seed` | `number` | Every hand's seed is derived from it. |
| `roundWind` | `Seat` | Goes East → South → West → North. |
| `dealer` | `Seat` | |
| `handNumber` | `number` | |
| `dealerPassesInRound` | `0…4` | The round advances when this reaches 4. |
| `scores` | `Record<Seat, number>` | The running totals. Starting value per the Rules Reference (for example 2,000 each). |
| `results` | `{ handNumber, roundWind, dealer, outcome }[]` | |
| `currentHand` | `HandState` (optional) | |
| `status` | `'inProgress' \| 'finished'` | |

**State transitions**: when a hand ends, the settlement is applied to `scores`. The deal then stays
with or passes from the dealer according to the RuleSet's `dealerRotation(outcome)`. When the deal
has passed all four seats, the round wind advances. Play ends when the North round finishes (or
the East round, for `eastOnly`). Invariant: `Σ scores` stays the same (SC-007a).

### PracticeSession (UI-side wrapper)

`{ hand: HandState, handOrder: TileId[] /* the learner's own arrangement of their concealed tiles; a newly drawn tile goes at the end */, undoStack: HandState[] /* snapshots, cleared once another seat acts */, coachingOn: boolean, pace: 'slow' | 'normal' | 'fast' }`.
The game table keeps a `handOrder` the same way, saved with the game.
Undo is available only while the most recent action is the learner's and no later action by
another seat exists (FR-035).

---

## 4. Learning (`learning/`)

### Curriculum → Module → Lesson

| Entity | Fields |
|--------|--------|
| `Module` | `id: 'm1'…'m8'`, `order`, `title`, `summary`, `lessons: LessonId[]`, `testOut: KnowledgeCheck` (FR-020) |
| `Lesson` | `id` (for example `m3-l2-chows`), `moduleId`, `order`, `title`, `objectives: string[]`, `explanation: ExplanationStep[]`, `demonstration: Demonstration`, `exercise: Exercise`, `knowledgeCheck: KnowledgeCheck`, `introducesTerms: TermId[]`, `ruleRefs: RuleId[]` |
| `ExplanationStep` | `text` (inline markup `{term:…}`, `{tile:…}`; ≤ 120 words), `visual?: VisualRef` |
| `Demonstration` | `steps: { state: DemoState, caption: string, claims?: ContentClaims }[]`, where `DemoState` is a table or tray snapshot that the shared table components render (FR-016) |
| `ContentClaims` | `{ complete?: boolean, waits?: TileKindId[], waitType?: 'single' \| 'multiple', meldType?: MeldType \| 'invalid', score?: number }`: facts a demonstration or explanation visual states about the hand it shows. The content lint (L-7) checks each one against the engine. |
| `GlossaryTerm` | `id`, `term`, `definition`, `introducedIn: LessonId`, `zh?` |

The planned curriculum has 8 modules and about 43 lessons. The exact list is defined in
`/speckit-tasks` and the content tasks. Planned lessons per module: M1 4, M2 6, M3 5, M4 5,
M5 6, M6 6, M7 5, M8 6.

### Exercise and Question (both discriminated by `kind`)

| `kind` | Payload | Correct answer comes from |
|--------|---------|---------------------------|
| `identifyCategory` | the tile, category options | the `TileKind` |
| `matchIdentical` | a grid of tiles | equal `kind` |
| `sortIntoGroups` | tiles plus groups (suits or categories) | the `TileKind` |
| `buildMeld` | a tray, the target meld type (or "any valid") | rules `validateMeld` |
| `isHandComplete` | a hand | rules `analyzeHand().complete` |
| `findWaits` | a 13-tile hand | rules `analyzeHand().waits` |
| `claimDecision` | a scripted table state, a discard | `legalActions`; with `strategic`, the coach `hint` (passing can be right even when a claim is legal) |
| `setupStep` | a setup simulation step | the game engine setup |
| `chooseDiscard` | a 14-tile hand (plus own exposed sets, discards and opponents' exposed sets) | the coach `rankDiscards`: the top tile, or any tied with it |
| `computeScore` | a winning hand plus context | `scoreHand` |
| `multipleChoice` | a prompt, options with feedback for each | authored |

Every item has `hints: string[]` (at least 1) and `feedback` for each kind of wrong answer
(FR-017, FR-018). Authored `expected` values, where present, are cross-checked against the engine
in tests (R14).

### KnowledgeCheck

`{ questions: Question[], passThreshold: 0.8 }` (FR-019). A lesson's knowledge check has **exactly 5
questions** (4 of 5 passes) and a module's `testOut` **exactly 10** (8 of 10 passes); lint check L-9. An `Attempt` is
`{ startedAt, finishedAt, score: 0…1, answers: { questionId, correct: boolean }[] }`.

### LessonProgress (state machine)

```text
locked ──(previous lesson completed, or module tested out)──► available
available ──(opened)──► inProgress
inProgress ──(knowledge check score ≥ 0.8)──► completed
completed ──(revisit or retake)──► completed   (the best score is kept; FR-021)
```

The first lesson of M1 starts as `available`. Passing a module's test-out marks all of that
module's lessons `completed` and makes the next module's first lesson `available`.

### LearnerProgress (persisted)

| Field | Type |
|-------|------|
| `lessons` | `Record<LessonId, { status, bestScore?: number, attempts: number, wrongQuestionIds: QuestionId[], lastStep?: number }>` |
| `modulesTestedOut` | `ModuleId[]` |
| `currentPosition` | `{ lessonId, step }` |
| `contentVersion` | `string` (used to reconcile lessons that were removed or renamed; see the edge case) |

---

## 5. Persistence (`persistence/`)

| Key | Contents | Notes |
|-----|----------|-------|
| `mahjong-academy:progress` | `Envelope<LearnerProgress>` | |
| `mahjong-academy:practice` | `Envelope<PracticeSession>` (optional) | Saved after every action (FR-040). |
| `mahjong-academy:game` | `Envelope<Game>` (optional) | Snapshot taken at the start of each hand. The game resumes from the start of that hand (US4 scenario 10). |
| `mahjong-academy:settings` | `Envelope<{ pace, coachingInPlay, reducedMotionOverride? }>` | |

`Envelope<T> = { schemaVersion: number, savedAt: string /* ISO */, data: T }`. Reading runs
`validate → migrate → validate`. On failure the raw value is copied to
`mahjong-academy:corrupt:<iso>`, whatever is still valid is kept, and a notice is shown. No
personal data is ever stored (FR-047).
