# Content accuracy review: Hong Kong (T077)

**Status**: **Approved** by the product owner (2026-12-30)
**Checked against**: [Hong Kong Rules Reference](hong-kong.md), approved 2026-12-29, and its decisions D1–D15
**Scope**: the Hong Kong module (`src/learning/content/hk-hong-kong/**`: six lessons and the
10-question test-out), the 24 glossary terms with `variant: 'hong-kong'`, the Hong Kong coach and
lesson text (`hk.*`, `faan.*`, `hand.validWin`, `hand.belowMinimum`, `discard.faan*` and
`score.faanCorrect` in `src/coach/templates/en.ts`, and the faan "why" strings in
`src/learning/engine/grade.score.ts`), the [comparison page](comparison.md), and a cross-variant
check in both directions (R14, SC-HK-004)

## Reviewers

| Reviewer                 | Role                  | Date       | Covered                                                                                                                                          |
| ------------------------ | --------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Claude (AI coding agent) | Reviewer              | 2026-12-29 | Everything in scope: explanations, captions, trays, demonstrations, prompts, hints, options, feedback, success text, glossary, coach, comparison |
| Product owner            | Reviewer and approver | 2026-12-30 | Every finding below and the open decisions                                                                                                       |

## Method

1. Read the whole Hong Kong Rules Reference, including decisions D1–D15 and the worked examples.
2. Read each lesson, the test-out, the glossary terms and the coach text claim by claim against the
   section it depends on.
3. Answers were not re-derived by hand. The content lint already fails if any of them disagrees with
   the Hong Kong engine: L-7 grades every exercise and question, scores every demonstrated hand and
   checks every test-out answer under the lesson's own rule set. The engine itself is tested against
   the reference's worked examples. The review therefore concentrated on the **prose**.
4. The cross-variant check is partly automatic: L-8 (no other variant named outside a variant
   aside, and only Riichi and American kept out of Hong Kong lessons), L-10 (a lesson cites only its
   own variant's rule ids and glossary terms) and L-11 (every Hong Kong term has a Chinese name and
   is introduced in a Hong Kong lesson). By hand, the Hong Kong lessons were searched for Chinese
   Classical scoring words (doubles, base points, going out, 1,000, 2,000), and the core lessons for
   "faan".
5. Fixed clear errors directly; listed judgement calls as open decisions; proposed no change to the
   Rules Reference.

Verdicts: **✓** agrees with the reference; **Fixed** was wrong or misleading and has been corrected;
**Open** is a judgement call for the owner.

## Findings: corrected

| #   | Where                   | Was                                                                                       | Rule                                                    | Problem                                                                                                                           | Now                                                                                       |
| --- | ----------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| F1  | hk test-out, question 9 | "North wins on a discard. Who deals the next hand?" (answer: the player after the dealer) | HK-ROTATION                                             | The dealer was not named. If North were the dealer, North would keep the deal and the given answer would be wrong                 | "East is the dealer, and North wins on a discard. Who deals the next hand?" Answer: South |
| F2  | hk-l3, explanation 4    | "Every other pattern stacks"                                                              | HK-FAAN-ALL-FLOWERS, HK-FAAN-KONG-REPLACEMENT, HK-LIMIT | Too broad: All four Flowers replaces Own Flower, a replacement-tile win includes self-drawn, and a limit hand earns no other faan | "The other big patterns stack: All Pungs plus Mixed one suit is 6 faan."                  |
| F3  | `CountFaanExercise`     | A hand with an empty list of exposed sets showed a stray "0"                              | (display)                                               | Not a rules error, but visible text that meant nothing (found while writing T054's tests)                                         | Nothing is shown                                                                          |

## Open decisions for the owner

| #   | Where                   | Question                                                                                                                                                                                                                    | Recommendation                                                                                                    |
| --- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| O1  | Glossary, Chinese names | Five Chinese names are common Cantonese terms but do not appear in the Rules Reference: 三番起糊 (minimum faan), 滿貫 (the limit), 箭刻 (Pung of Dragons), 例牌 (limit hand) and 半銃 (half-shooter). The other 19 match it | Keep them, and add each to its section of the reference at the next revision, so the glossary and reference agree |
| O2  | hk-l6, explanation 3    | "The coach at the practice table warns you when a claim leaves no way to 3." True when coaching is on (the Practice default); in Play, coaching is off by default                                                           | Keep; or add "with coaching on"                                                                                   |

**Decisions** (owner, 2026-12-30): **O1** keep the five names and add each to its section of the
Hong Kong Rules Reference: done in v1.0.1, approved 2026-12-30. **O2** applied: hk-l6 now reads "With coaching on, the coach warns you when a claim
leaves no way to 3."

## Lessons

| Lesson                       | Claims checked                                                                                                                                                                                                                                                                               | Verdict |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| hk-l1 Same game, new scoring | What is shared (tiles, wall, deal of 13 and 14, turns, claims, four sets and a pair: HK-TILES-SET, HK-SETUP-WALL, HK-HAND-FOUR-SETS-PAIR); faan added pattern by pattern (HK-FAAN-COUNTING); 3-faan minimum (D1); 10-faan limit (D2); chicken hand                                           | ✓       |
| hk-l2 Everyday faan          | Self-drawn 1; concealed 1 on a discard or a self-draw, concealed Kongs allowed (D6); All Chows 1 with any pair (D7); no bonus 1; own Flower and Season 1, seat numbers 1–4; a full set 2, replacing the own-tile faan; Dragon Pung 1 each; seat and prevailing wind 1 each, both on one Pung | ✓       |
| hk-l3 Big patterns           | All Pungs 3; Mixed one suit 3; Pure one suit 7; Mixed terminals and honors 1 (always All Pungs too); Small three Dragons 5 and Great three Dragons 8, including their Dragon faan; Small four Winds 6, including Mixed one suit                                                              | ✓ (F2)  |
| hk-l4 Limit hands            | The nine limit hands, each 10 outright with no other faan; the cap at 10; last tile 1 (last wall tile or the discard after it); replacement tile 2, including self-drawn; robbing a Kong 1                                                                                                   | ✓       |
| hk-l5 Who pays               | The half-spicy table 3→8 … 10→128 (D3); half-shooter: the discarder 2 × base, the others 1 × base, and a robbed Kong paid in the same way (D4); self-draw: all three 2 × base; drawn hand pays nothing; no dealer bonus (D11); totals from 0 (D15)                                           | ✓       |
| hk-l6 The dealer and claims  | The dealer keeps the deal after a dealer win or a draw (D12, HK-ROTATION); the deal passes "to the right", as in the core course; head bump (D13); a claim exposes a set and ends the concealed faan; a Chow claim ends All Pungs                                                            | ✓ (O2)  |
| hk test-out                  | Ten questions across the six lessons                                                                                                                                                                                                                                                         | ✓ (F1)  |

## Glossary

All 24 Hong Kong terms were read against their sections: faan, minimum faan, chicken hand, limit
(Hong Kong), concealed hand, All Chows, No Flowers or Seasons, own Flower, all four Flowers, Pung of
Dragons, Pung of your wind, All Pungs, Mixed one suit, Pure one suit, Mixed terminals and honors,
Small and Great three Dragons, Small four Winds, limit hand (Hong Kong), winning on the last tile,
winning on a replacement tile, half-spicy table, half-shooter and head bump. Each definition agrees
with the reference ✓. Their Chinese names: see O1.

The four Chinese Classical scoring terms (base points, double, limit, limit hand) are now marked
`variant: 'chinese-classical'`, so L-10 keeps them out of Hong Kong lessons. Both kinds of term are
labelled with their rule set on the glossary page.

## Coach and lesson feedback

The `hk.*` coach templates (faan check, claim warning, below-minimum, ready but too few) and the
lesson feedback (`faan.*`, `hand.validWin`, `hand.belowMinimum`, `discard.faan*`,
`score.faanCorrect`, and the faan "why" strings) state the minimum, the cap, the table and the
payments as the reference does, and each cites an `HK-` rule ✓. "Why?" links go to
`/rules/hong-kong#HK-…` (end-to-end tested).

## Comparison page

Every row was read against both references. Each cited rule id has a section in its own document
(lint L-12), and each is a link on `/rules/compare` ✓. Decision numbers D1–D15 are quoted correctly.

## Cross-variant check

| Direction                                                     | Automatic                                                           | By hand                                                                                             | Verdict |
| ------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------- |
| No Chinese Classical rule, term or score in Hong Kong content | L-10 (rule ids, terms), L-7 (every score is the Hong Kong engine's) | Searched for "doubles", "base points", "going out", "1,000", "2,000": none                          | ✓       |
| No Hong Kong rule, term or score in Chinese Classical content | L-8 (variant names only in variant asides), L-10                    | Searched the core lessons for "faan": none                                                          | ✓       |
| Variant side notes now true                                   | L-8                                                                 | The M1 L1 note and the reference's "About this variant" say Hong Kong is offered, with links (T074) | ✓       |

## Sign-off

- [x] Decisions O1 and O2 made (2026-12-30)
- [x] Product owner: findings F1–F3 accepted, Hong Kong content approved.
      Name: **Product owner** Date: **2026-12-30**
