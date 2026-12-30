# Research: Hong Kong Mahjong Rule Set

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-29

Each decision lists what was chosen, why, and what else was considered. Decisions marked
**(Rules Reference)** are rules content. They are proposed here as the starting draft of
`docs/rules/hong-kong.md` and become binding only when the product owner approves that document
(FR-HK-002, constitution III.7). Nothing in the code may settle a rule question that the Rules
Reference has not.

## R1. How a second variant plugs in

**Decision**: Hong Kong becomes a second `RuleSet` object in `src/engine/rulesets/hong-kong/`,
next to `chinese-classical/`. The `RuleSet` interface is widened rather than forked:

- `id` becomes the union `RuleSetId = 'chinese-classical' | 'hong-kong'`;
- `scoringUnit: 'points' | 'faan'`;
- `minimumToWin: number` (0 for Chinese Classical, 3 for Hong Kong);
- `ruleIds` (each variant's own rule-id table and Rules Reference path).

`HandState.ruleSetId` uses the same union, so every hand records the rules it was dealt under.
Code that today imports `chineseClassical` directly (the tables, the Play page, the setup
demonstration and the learning graders) gets its rule set from one registry,
`getRuleSet(id)`.

**Rationale**: Feature 001 already routed almost everything that varies through `RuleSet`
(FR-005, research R6). Claim priority, Chow-from-left, the multiple-win rule, robbing the Kong,
the dead wall, scoring, settlement and rotation are all fields or functions on it, and the game
reducer, the claims logic, the AI and the coach take `rules` as a parameter. Widening the
interface keeps one engine and one source of truth (constitution III.4, VI.9).

**Alternatives considered**:
- *A separate Hong Kong engine*: duplicates the reducer, claims and AI, and the two would drift.
  Rejected.
- *A "house rules" options object on the Chinese Classical rule set*: mixes variants in one rule
  set, which Article III.2 forbids, and makes rule citations ambiguous. Rejected.

## R2. The minimum-faan win check

**Decision**: The win check becomes "complete **and** worth at least `rules.minimumToWin`". A new
engine function, `evaluateWin(state, seat, winBy, winningTile, rules)`, builds the scoring
context. That code currently sits inside `scoreWin` (seat wind, round wind, flags such as last
tile, loose tile, robbing the Kong, Heavenly and Earthly Hands) and is moved out so both use it.
`evaluateWin` returns `{ complete, breakdown, meetsMinimum }`.

`explainIllegal` (the single legality definition, G-1) uses it for `declareWin` and for win
claims, and reports `HK-WIN-MINIMUM-FAAN` with `{ faan, minimum }`. `legalActions`, the claim
window, the computer players and the coach all go through `explainIllegal`, so a below-minimum
win is impossible everywhere at once.

**Rationale**: Faan depend on how the hand is won (self-draw, robbing the Kong, the last tile) and
on seat and round winds. So legality needs exactly the context that scoring uses, and sharing the
builder means the two can never disagree. For Chinese Classical, `minimumToWin` is 0, so
behaviour is unchanged (SC-HK-007).

**Alternatives considered**:
- *A separate "can win" predicate in the Hong Kong rule set*: duplicates the context building.
  Rejected.
- *Checking the minimum only in the UI*: computer players could then make illegal wins. Rejected.

## R3. The scoring shape for faan

**Decision**: `ScoreBreakdown` gains `unit: 'points' | 'faan'`. Faan hands fill in:
- `lines[].faan`;
- `totalFaan` (before the limit);
- `faan` (after the cap);
- `limitApplied`;
- `finalScore`, the base payment from the faan table (R5).

The Chinese Classical breakdowns keep their current fields, with `unit: 'points'`. The scorer
evaluates every decomposition and keeps the one worth the most faan, then the most base payment
if faan tie. `ScoreBreakdownView` and `SettlementView` render either unit.

**Rationale**: One breakdown type keeps the UI, the coach and the grading in one code path.
Choosing the highest-scoring reading is the rule in both variants.

**Alternatives considered**: a separate `FaanBreakdown` type. That needs parallel UI and grading
code for little gain. Rejected.

## R4. The draft faan table (Rules Reference)

**Decision**: Draft `docs/rules/hong-kong.md` from Hong Kong Old Style (港式麻雀) as widely
published. The source is to be named in the document and checked when it is written (FR-HK-003).
Starting list:

| Pattern | Faan | Notes |
|---------|------|-------|
| Self-drawn (自摸) | 1 | |
| Concealed hand (門前清), won on a discard | 1 | |
| All Chows (平糊) | 1 | |
| No Flowers or Seasons (無花) | 1 | |
| Own Flower / own Season (正花) | 1 each | |
| Pung of Dragons | 1 each | |
| Pung of the seat wind / of the round wind | 1 each | Both count when they are the same wind |
| Win on the last tile (海底撈月) | 1 | |
| Win on a Kong replacement tile (槓上開花) | 1 | |
| Robbing a Kong (搶槓) | 1 | |
| All Pungs (對對糊) | 3 | |
| Mixed one suit (混一色) | 3 | |
| Mixed terminals and honors (混么九) | 1 | Plus All Pungs, which it implies |
| A full set of four Flowers or four Seasons (一台花) | 2 | Per set |
| Small three Dragons (小三元) | 5 | |
| Small four Winds (小四喜) | 6 | |
| Pure one suit (清一色) | 7 | |
| Big three Dragons (大三元) | 8 | |
| Limit hands at 10: Thirteen Orphans, Nine Gates, All Honors, All Terminals, Big Four Winds, Four Concealed Pungs, All Kongs, Heavenly Hand, Earthly Hand, all eight bonus tiles | 10 | |

Exclusions (for example, All Chows can't combine with self-drawn in some tables) are settled
pattern by pattern in the document.

**Rationale**: These are the patterns common to the main published Hong Kong tables. The
document records the choice wherever the tables disagree.

**Alternatives considered**: a minimal table of fewer than 10 patterns, for beginners. Rejected:
learners would meet the other patterns at a real table, and the spec asks for "the common faan
patterns". The module teaches the most common ones first.

## R5. Payment and the faan table (Rules Reference)

**Decision**:
- **Payment**: half-shooter, as the product owner chose (FR-HK-003). On a win from a discard, the
  discarder pays 2 × base and the other two pay 1 × base each. On a self-draw, all three pay
  2 × base. Robbing a Kong is paid like a discard, by the player who made the Kong.
- **Base by faan**: the "half-spicy" (半辣上) table, in which the base payment doubles at each
  faan up to 4 and then rises by half-steps (×1.5, then ×2 alternately) up to the limit of 10.
  The exact figure for each faan from 3 to 10 is copied from the named source into the Rules
  Reference and checked there.
- **Scale**: payments are shown as points, never money (spec Assumptions).
- **No dealer bonus**: the dealer does not pay or receive double.
- **Drawn hand**: nothing is paid.
- **Starting totals**: every player starts at 0 and totals may go negative.

**Rationale**: This is the owner's choice. The doubling curve sits under the same approval,
because tables differ in their exact steps.

**Alternatives considered**: the "full-spicy" table, which doubles at every faan. It makes high
hands much more valuable. Recorded as the alternative in the document.

## R6. Other Hong Kong rules (Rules Reference)

**Decision**: these are the same as Chinese Classical unless the source says otherwise:
- 144 tiles;
- the deal (13 tiles, the dealer 14);
- bonus tiles replaced from the back of the wall;
- the claim window and priority (win > Pung or Kong > Chow);
- Chow from the player on your left only;
- concealed, claimed and added Kongs;
- robbing only an added Kong.

These differ:
- **Two players claiming the same discard to win**: head bump (FR-HK-006), the same mechanism as
  Chinese Classical.
- **Dealer rotation**: the dealer stays on a dealer win and on a drawn hand. The deal passes when
  another player wins.
- **Dead wall**: to be confirmed from the source; the draft keeps 14.

Every rule is written out in full in the Hong Kong document with `HK-` ids, even where it matches
Chinese Classical, so a citation never crosses variants (FR-HK-007).

**Rationale**: Sharing the mechanics means the engine code is shared, and the learning module
teaches only real differences.

**Alternatives considered**: citing Chinese Classical rule ids for the shared rules. This breaks
FR-HK-007 and SC-HK-004. Rejected.

## R7. Rule ids and documents per variant

**Decision**: `src/engine/rules/ruleIds.ts` becomes one id table per rule set: `CC_RULES`
(unchanged values) and `HK_RULES` (`HK-…`). Each rule set exposes its table and the path of its
Rules Reference. `ruleIds.test.ts` checks every id against its own document, and a new test checks
that no `CC-` id is reachable from the Hong Kong rule set's violations or score lines, and the
reverse. Shared engine code that reports a violation, such as `CLAIM_CHOW_FROM_LEFT`, asks
`rules.ruleIds` for the id instead of importing a constant.

**Rationale**: It keeps contract R-7 ("every id has a section") and adds the cross-variant
guarantee as a test.

**Alternatives considered**: a prefix substitution, such as swapping `CC-` for `HK-` at render
time. It breaks silently when a rule exists in only one variant. Rejected.

## R8. Computer players under Hong Kong rules

**Decision**: The beginner policy stays, with Hong Kong awareness added in
`src/engine/ai/faanPlan.ts`:
- estimate the best reachable faan from the current tiles and melds (honor-Pung pairs, the
  dominant suit for one-suit hands, All Pungs, concealment);
- when choosing a discard, rank the tiles that keep a route to the minimum;
- claim a Pung or Chow only if a route to the minimum remains afterwards.

Win claims are already filtered by `explainIllegal` (R2).

**Measure** (FR-HK-018), on seeds 1–1000 in both variants:
- **Ready-hand conversion**: of the hands where a computer player reaches a ready hand with at
  least one waiting tile that would give a legal win (≥ 3 faan under Hong Kong rules), the share
  it goes on to win. The Hong Kong share must be at least the Chinese Classical share.
- **Draw rate**: at most 35% of Hong Kong hands end in a draw.

Raw win rates are not compared, because the minimum makes Hong Kong wins rarer by design.

**Rationale**: It is the smallest change that keeps computer players from stalling every hand
into a draw, and it is measurable.

**Alternatives considered**: no change. Computer players would chase hands below the minimum and
draw too often. Rejected. Also considered: a full expected-value search, which is unnecessary
for beginner opponents (constitution X.5).

## R9. Coaching at a Hong Kong table

**Decision**: The coach gets Hong Kong templates in `src/coach/templates/en.ts` with ids
`hk.*`:
- **Faan outlook**: "Your hand could reach about 4 faan: a Pung of Red Dragons (1) and one suit
  with honors (3)." It uses R8's estimator.
- **Claim warning**: "Claiming this Chow leaves no way to reach 3 faan."
- **Below-minimum refusal**: "Complete, but only 2 faan; you need 3."
- **Hints**: hints name patterns.

Every message cites `HK-` rules.

**Rationale**: This is the main strategic difference the spec asks the coach to cover
(FR-HK-017, Assumptions).

## R10. Saving and choosing the rule set

**Decision**:
- **Settings** gains `ruleSets: { practice: RuleSetId; play: RuleSetId }`, defaulting to Chinese
  Classical when missing.
- **Storage keys**: Hong Kong hands and games use new keys, `practice-hk` and `game-hk`. The
  existing `practice` and `game` keys keep holding Chinese Classical data, with no migration and
  no notice (SC-HK-007).
- **Validators** accept both rule-set ids. A saved hand whose `ruleSetId` doesn't match the key
  it was found under is treated as corrupt, with the usual recovery (S-3).
- **Switching**: changing the rule set never touches a hand in progress (spec edge case). The new
  choice applies to the next hand or game, and each key resumes its own.

**Rationale**: Separate keys make "resume both separately" (US1-5, US3-4) trivial and need no
schema change to existing data.

**Alternatives considered**: one key holding a record per rule set. That needs a migration of
existing saves for no user benefit. Rejected.

## R11. The Hong Kong module in the curriculum

**Decision**:
- **Module**: a new module `hk` (ModuleId), with `track: 'hong-kong'` and
  `requires: ['m1' … 'm6']` (completed or tested out). It is listed on `/learn` under
  "Other rule sets". The curriculum-complete count and the dashboard's next step use only
  `track: 'core'` modules (FR-HK-013).
- **Lessons**: each lesson has `ruleSet: 'hong-kong'`. The learning engine's `answerKey` and
  graders take the rule set from the lesson rather than importing Chinese Classical. Every other
  lesson defaults to Chinese Classical, so feature 001's content is untouched.
- **Planned lessons (6)**:
  1. Same game, different scoring (faan; the minimum of 3).
  2. Everyday faan (self-draw, concealed, All Chows, flowers, honor Pungs).
  3. Big patterns (All Pungs, one suit, Dragons and Winds).
  4. Limit hands and the limit.
  5. Who pays (half-shooter, self-draw, the payment table).
  6. Dealer, rotation and claims.
- **Exercises**: three existing kinds are reused with the rule set as a parameter.
  `handComplete` becomes "valid win or not", with the minimum. `computeScore` counts faan and pays
  out. `chooseDiscard` aims for faan. One new kind, `countFaan`: pick the patterns, then enter the
  total. Its feedback names the first missed pattern (US2-3).
- **Content lint**:
  - L-7 (authored answers equal the engine's) applies per rule set.
  - New L-10: a lesson may cite only its own variant's rule ids and glossary terms.
  - New L-11: Hong Kong glossary terms carry `variant: 'hong-kong'` and a Chinese name.
  - L-8 is amended: the words "Hong Kong" may also appear in lessons whose `ruleSet` is
    `hong-kong`. Chinese Classical lessons still mention other variants only in a `variant-aside`.
  - L-9 (5 questions per check, 10 per test-out) applies to the Hong Kong module unchanged.
- **Content version**: bumps to `2027.1.0`. `reconcile` adds the new module without touching
  existing records.

**Rationale**: It teaches only the differences (spec Assumptions), keeps existing progress intact
and reuses the proven exercise components.

**Alternatives considered**: a full parallel Hong Kong curriculum. That is out of scope by the
spec's assumption.

## R12. Rules screen and routes

**Decision**:
- `/rules` becomes a chooser that defaults to the learner's last-used rule set. Each reference has
  its own route: `/rules/chinese-classical` (the current page), `/rules/hong-kong` and
  `/rules/compare`.
- `/rules` keeps working for existing links and redirects to the default.
- "Why?" links use the rule set's document path plus the rule id anchor.
- The comparison page is authored Markdown, `docs/rules/comparison.md`. Each row cites both
  documents' rule ids, and a test checks those anchors exist (lint L-12).

**Rationale**: Stable URLs for each reference, and the comparison is checked for broken citations.

## R13. Performance and bundle

**Decision**: The Hong Kong rule set, its Rules Reference text and the Hong Kong lessons load on
demand (with the table, lesson and Rules routes), so the initial-route budget of 250 KB gzip is
unaffected.

**Amended** (owner decision, 2026-12-30): the Hong Kong rule set and lessons are in the initial
route, because the rule-set registry and the curriculum are imported synchronously. This adds
13.5 KB gzip (154.9 → 168.4 KB, budget 250 KB) and is accepted. `scripts/check-bundle-size.mjs`
reports it; the budget remains the hard limit. The faan scorer must stay within the existing budget of ≤ 10 ms per decision for the
engine. The win check scores every decomposition, but there are few, and `analyzeHand` stays
≤ 1 ms.

## R14. Content accuracy review

**Decision**: As in feature 001's T187, the Hong Kong module and coach texts get an accuracy
review against the approved `docs/rules/hong-kong.md`, recorded in
`docs/rules/content-review-hk.md`. It adds a cross-variant check: no Chinese Classical rule, term
or score anywhere in Hong Kong content (SC-HK-004), and the reverse.
