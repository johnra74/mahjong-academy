# Contract: Learning Content Changes for Hong Kong

Extends [feature 001's learning-content contract](../../001-mahjong-learning-platform/contracts/learning-content.md).
Types are in [data-model.md](../data-model.md) §4.

## The Hong Kong module

| Order | Lesson id | Title | Teaches | Exercise |
|-------|-----------|-------|---------|----------|
| 1 | `hk-l1-same-game-new-scoring` | Same game, new scoring | What stays the same; faan; the minimum of 3; the limit of 10 | `handComplete` with `checkMinimum` ("valid win or not?") |
| 2 | `hk-l2-everyday-faan` | Everyday faan | Self-drawn, concealed, All Chows, flowers, honor Pungs | `countFaan` |
| 3 | `hk-l3-big-patterns` | Big patterns | All Pungs, mixed and pure one suit, Dragons and Winds | `countFaan` |
| 4 | `hk-l4-limit-hands` | Limit hands | The limit hands and the cap | `handComplete` with `checkMinimum` |
| 5 | `hk-l5-who-pays` | Who pays | Half-shooter, self-draw, the payment table | `computeScore` (payments) |
| 6 | `hk-l6-dealer-and-claims` | The dealer and claims | Rotation; head bump; aiming for faan when claiming | `chooseDiscard` (aiming for faan) |

- Lesson files are named `l1-same-game-new-scoring.ts` … `l6-dealer-and-claims.ts` in
  `src/learning/content/hk-hong-kong/`, so ids follow the `${moduleId}-${file name}` rule.
- Each lesson opens with a short "same / different" explanation step.
- Each lesson has the full structure (L-2) and a 5-question check (L-9).
- The module has a 10-question test-out (L-9).
- The module is `track: 'hong-kong'` and `requires: m1–m6` (FR-HK-013).

## Grading

- `answerKey(exercise, rules)` and every grader take the lesson's rule set
  (`getRuleSet(lesson.ruleSet ?? 'chinese-classical')`).
- **`countFaan`**: correct only if the chosen patterns equal the engine's set **and** the total
  equals the engine's capped faan. Feedback for a wrong answer names, in order: the first missing
  pattern (with its faan), or the first wrongly chosen pattern, or, when the patterns are right
  and the total is wrong, the correct sum.
- **`handComplete` with `checkMinimum`**: the answer is "valid win" only if the hand is complete
  and at least 3 faan. A complete hand below the minimum has the answer "not a valid win", with
  the explanation "complete, but only N faan".

## Lint (added to `npm test`)

| # | Rule | Spec |
|---|------|------|
| L-7 (extended) | Every authored answer and demonstration claim equals the engine's under the **lesson's** rule set. | III.5 |
| L-8 (amended) | Other variants' names appear only in `variant-aside` lessons, or, for "Hong Kong", in lessons whose `ruleSet` is `hong-kong`. | FR-006, FR-HK-007 |
| L-10 | A lesson's `ruleRefs`, `{rule:…}` links, explanations and term links use only its own variant's rule ids (`CC-` or `HK-`) and glossary terms (a Hong Kong-only term only in Hong Kong lessons). | FR-HK-007, SC-HK-004 |
| L-11 | Every glossary term with `variant: 'hong-kong'` has a `zh` name, and is introduced in a Hong Kong lesson. | FR-HK-015 |
| L-12 | Every `ruleId` cited in `docs/rules/comparison.md` has a section in the matching document. | FR-HK-020 |
