# Content accuracy review (T187)

**Status**: **Approved** by the product owner (2026-12-30); T187 done
**Checked against**: [Rules Reference](chinese-classical.md) v1.0.1 (approved 2026-12-28); updated to v1.0.2 after this review (P1, P3), and v1.0.3 (feature 002, the variant note)
**Scope**: all 8 modules, 43 lessons and 8 test-outs in `src/learning/content/**`, the glossary, and
the coach's English text (`src/coach/templates/en.ts` and the inline "why" strings in
`src/learning/engine/grade.*.ts` and `src/ui/features/practice/ClaimPrompt.tsx`)

## Reviewers

| Reviewer                 | Role                  | Date       | Covered                                                                                                                                                               |
| ------------------------ | --------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude (AI coding agent) | Reviewer              | 2026-12-29 | Everything in scope, section by section: explanations, captions, trays, demonstrations, asides, prompts, hints, options, feedback, success text, glossary, coach text |
| Product owner            | Reviewer and approver | _pending_  | Independent read of Modules 5, 7 and 8 ([spot-check pack](spot-check/)), every finding below, and the open decisions                                                  |

## Method

1. Read the whole Rules Reference.
2. Exported every lesson's text, module by module, with tile names written out, and read each claim
   against the rule it depends on.
3. Answers were not re-derived by hand: the content lint (L-7, `src/learning/content/lint.test.ts`)
   already fails if any authored answer, score or wait differs from what the rules engine computes,
   and the engine is tested against the 37 worked examples. The review therefore concentrated on
   what the lint cannot check: the **prose**. A few computed answers were checked by hand anyway
   (m8-l3-q4: 20 + 2 seat-wind pair + 4 Plum = 26, × 2 own Flower = 52 ✓).
4. Fixed clear errors directly; listed judgement calls as open decisions for the owner; proposed,
   but did not make, changes to the Rules Reference.

Verdicts: **✓** agrees with the rule; **Fixed** was wrong or misleading and has been corrected;
**Open** is a judgement call for the owner; **Accepted** is a deliberate simplification that does not
contradict the rule.

## Findings: corrected

| #   | Where                        | Was                                                                                                                       | Rule                                     | Problem                                                                                                                                     | Now                                                                                                                                                  |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | m5-l4 demonstration, step 2  | "you discard, and North misses a turn"                                                                                    | CC-TURN-ORDER, CC-CLAIM-PRIORITY         | You are South claiming West's discard: North **and East** are skipped (the lesson's own step 2 says "anyone between the discarder and you") | "…and North and East miss their turns."                                                                                                              |
| F2  | m8-l6 explanation 3          | losers count "only their sets, valuable pairs and bonus tiles"                                                            | CC-SCORE-LOSERS                          | Losers also get the doubles for honour Pungs and Kongs and for Flowers and Seasons; "only" denied them                                      | "…their sets, valuable pairs and bonus tiles, and the doubles for honour Pungs and bonus tiles (but no 20 for going out and no whole-hand doubles)." |
| F3  | m7-l3 explanation 4          | "The tile may also come back to you from the wall."                                                                       | CC-CLAIM-WINDOW                          | A discard never returns to the wall; contradicts m7-l4 ("can never come to you")                                                            | "Another copy of it may still come to you from the wall."                                                                                            |
| F4  | m6-l5 explanation 4          | "You will learn exactly when you may claim a discard in Module 5…"                                                        | (course order)                           | Module 6 comes after Module 5: a stale forward reference                                                                                    | "You learned when you may claim a discard in Module 5. Module 8 shows how much each kind of set scores."                                             |
| F5  | m4-l4 explanation 3          | "Bonus tiles add to your score if you win."                                                                               | CC-SCORE-LOSERS, CC-SCORE-BONUS-TILE     | Losers score their bonus tiles too                                                                                                          | "Bonus tiles add to your score."                                                                                                                     |
| F6  | m5-l3 explanation 3          | "A Chow claimed from a discard is exposed, like any claimed set. The only claim that ignores this rule is a claim to win" | CC-CLAIM-CHOW-FROM-LEFT, CC-SCORE-PUNG   | "This rule" read as the exposure rule, suggesting winning claims are not exposed; it meant the from-the-left rule                           | Sentences swapped so "this rule" follows the from-the-left rule                                                                                      |
| F7  | m5-l6-q5 hint                | "Bigger beats smaller."                                                                                                   | CC-CLAIM-PRIORITY                        | A Pung and a Chow are the same size; priority is by kind, not size                                                                          | "Remember the order: a win, then a Pung or Kong, then a Chow."                                                                                       |
| F8  | m5-l2 explanation 3          | "The next three lessons show…"                                                                                            | (course order)                           | The topics listed span four lessons (l3 to l6)                                                                                              | "The next lessons show…"                                                                                                                             |
| F9  | m7-l3 explanation 2          | "…earns an extra double."                                                                                                 | CC-DOUBLE-CONCEALED; Article II (terms)  | "Double" is not introduced until Module 8                                                                                                   | "…has its whole score doubled."                                                                                                                      |
| F10 | m7-l4-q3 option and feedback | "A tile in the dead wall" / "The dead wall is where loose tiles come from."                                               | CC-SETUP-WALL; Article II (terms)        | The course never introduces "dead wall"; it calls those tiles "loose tiles"                                                                 | "One of the loose tiles behind the break" / "Loose tiles are replacements for Flowers, Seasons and Kongs. …"                                         |
| F11 | Glossary, Base points        | "20 for going out, plus points for Pungs, Kongs, valuable pairs and bonus tiles"                                          | CC-SCORE-SELF-DRAW, CC-SCORE-SINGLE-WAIT | Left out the two 2-point extras taught in m8-l2                                                                                             | "20 for going out (plus 2 for a self-draw or a single wait), and points for…"                                                                        |
| F12 | m7-l2, m7-l3                 | "A Pair of Dragons", "a Pair of Red Dragons"                                                                              | (style)                                  | Capital P, unlike every other use of "pair"                                                                                                 | lower case                                                                                                                                           |
| F13 | m1-l4 demonstration          | captions "1. The tiles…", "2. The deal…"                                                                                  | (presentation)                           | The player already shows "Step 1 of 6": the numbers appeared twice                                                                          | numbers removed from the captions                                                                                                                    |

No finding changes an answer: the content lint, unit tests and the end-to-end specs that assert
lesson text all still pass (see Validation).

## Findings: open decisions for the owner

| #   | Where                                              | Text                                                                                    | Rule                                   | Question                                                                                                                                                              | Recommendation                                                                                                                              |
| --- | -------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| O1  | m5-l3 explanation 2, m5-l3-q5                      | "A Chow from anyone else would make players skip their turns, so it is not allowed."    | CC-CLAIM-CHOW-FROM-LEFT                | The Rules Reference gives no reason for the rule. This one is weak: a Pung from anyone also makes players skip turns, and it is allowed. A sharp learner may notice.  | Reword: "A Chow is the easiest set to make, so it may only take the place of your own draw: you were about to have a turn anyway." Keep q5. |
| O2  | m6-l5 explanation 2, exercise, m6-l5-q5            | "The claimed tile is often laid sideways, to show it came from someone else."           | (not in the Rules Reference)           | A table custom, not a rule. The exercise and q5 depend on it, and the practice table draws it.                                                                        | Keep (it is described as a custom, "often"), and record it in the Rules Reference as a presentation note (proposal P3).                     |
| O3  | m2-l6 explanation 3                                | "A bonus tile that matches your own seat is worth a little more."                       | CC-DOUBLE-OWN-FLOWER, -OWN-SEASON      | It is a double: it can double the whole hand's score, which is more than "a little".                                                                                  | "…is worth extra: you will see how much in Module 8."                                                                                       |
| O4  | m5-l4 explanation 3, m6-l5 explanation 3, m7-l3-q4 | "exposed sets score less" / "concealed sets score more than exposed ones"               | CC-SCORE-CHOW, CC-DOUBLE-CONCEALED     | An exposed Chow scores 0, the same as a concealed one. The statement is still true for the hand as a whole, because any claimed set loses the fully concealed double. | Accept as written; the precise values are taught in m7-l3 and m8-l2.                                                                        |
| O5  | m6-l2 explanation 2                                | "a suit with 3 or 6 tiles needs only sets; a suit with 2, 5 or 8 tiles holds the pair…" | CC-HAND-FOUR-SETS-PAIR                 | The counting tip lists 1 to 8 tiles only and assumes no Kongs (9, 11 and 12 follow the same pattern).                                                                 | Accept: a beginner's tip, and q5 states "no Kongs".                                                                                         |
| O6  | m8-l5 explanation 2                                | Thirteen Orphans described without "must be fully concealed"                            | CC-LIMIT-THIRTEEN-ORPHANS              | It has no sets, so nothing can be claimed for it except the winning tile: it is concealed automatically.                                                              | Accept as written.                                                                                                                          |
| O7  | m1-l1 explanation 1                                | "began in China in the 1800s"                                                           | (history, outside the Rules Reference) | Not a rule, so not checkable against the reference. It matches the usual account (mid to late 19th century).                                                          | Accept, or confirm against a source if you prefer.                                                                                          |

## Proposed changes to the Rules Reference (not made)

The Rules Reference is owner-approved, so these are proposals only. None changes a rule.

| #   | Where                           | Proposal                                                                                                                                                                                                                                                                                         |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1  | Introduction, lines 11–13       | Remove "Sections marked **⚠ pending decision** are not yet settled. Code that depends on them must not be written until they are (tasks T096 and T136)." Both decisions were approved on 2026-12-28 and no section is still marked. Version 1.0.2 (PATCH).                                       |
| P2  | "⚠ Source check", lines 248–251 | Still open: the scoring values have not been checked page by page against Millington. This review cannot close it (it checks lessons against the reference, not the reference against the book). Either keep it as a known open item, or check the book and record any difference as a Decision. |
| P3  | Claims or Kongs section         | If O2 is kept, add a presentation note: "When a set is exposed by a claim, the claimed tile is commonly turned sideways to show who discarded it. This is a custom, not a rule."                                                                                                                 |

## Checked and accurate

The claims below were read against the rules listed and agree with them.

- **Module 1** (CC-TILES-SET, CC-HAND-FOUR-SETS-PAIR, CC-SETUP-DEALER, CC-SETUP-DEAL, CC-TURN-ORDER,
  CC-WALL-EXHAUSTED): 144 tiles; four players; four sets and a pair; seat order, with South on
  East's right and North on East's left; East is always the dealer and starts with 14; play goes East,
  South, West, North; a drawn hand when the wall runs out. Variant aside: matches "About this variant".
- **Module 2** (CC-TILES-SET, CC-MELD-NO-BONUS, CC-SETUP-BONUS-REPLACE): 108 + 28 + 8; four copies of
  suit and honor tiles, one of each bonus tile; terminals 1 and 9, simples 2 to 8; bonus numbers 1 to 4
  for East to North; bonus tiles are set aside and replaced and never form sets. Accepted: m2-l6 says the
  replacement comes "from the wall", which is true (loose tiles are part of the wall); Module 4 refines it.
- **Module 3** (CC-MELD-*): set sizes; pairs, Pungs and Kongs of identical tiles; Chows of one suit, in a
  row, never wrapping, never honors; a Kong counts as one set and earns a replacement; 15 tiles with one
  Kong.
- **Module 4** (CC-SETUP-*): 18 × 2 walls of 36; the dealer by the highest dice, with ties throwing
  again; seat winds counter-clockwise; East breaks the wall; 14 loose tiles; 4-4-4-1 plus 1 for East;
  bonus tiles replaced from East onwards, repeatedly; East discards first without drawing. Accepted: the
  break omits "from the right-hand end", which changes nothing in play.
- **Module 5** (CC-TURN-_, CC-CLAIM-_, CC-KONG-*, CC-WALL-EXHAUSTED): apart from F1, F6, F7 and F8, every
  claim agrees: the latest discard only, before the next draw; a Chow only from the player before you;
  a Pung or Kong from anyone; a win from anyone; play jumps to the claimer; three ways to make a Kong,
  with the replacement, no Kong once the wall is empty, and robbing only added Kongs; priority, with the
  next in turn winning a tie and speed not mattering; a drawn hand keeps the dealer.
- **Module 6** (CC-HAND-*, CC-SCORE-PUNG decision): tile counts with Kongs; splitting a hand; waits of
  each shape; a tile with all four copies visible is not a wait; concealed and exposed; self-draw or a
  discard; a set completed by the winning discard counts as exposed.
- **Module 7** (advice; the rule facts it uses: CC-HAND-WAITS, CC-MELD-CHOW-NO-WRAP, CC-SCORE-PUNG,
  CC-DOUBLE-CONCEALED, CC-DOUBLE-DRAGON, -SEAT-WIND, -PREVAILING-WIND, -ONE-SUIT): how many Chows a
  tile fits; tile counts; a concealed Pung is worth twice an exposed one (4 against 2 for 5s); dead and
  live tiles; one-suit hands score well; Pungs of 1s and 9s score more than simples. Every advised
  discard and claim is the coach's own ranking (L-7), and the reason shown is the coach's explanation.
- **Module 8** (CC-SCORE-_, CC-DOUBLE-_, CC-LIMIT*, CC-SETTLE-*, CC-SCORE-START): 20 for going out; +2
  for self-draw and +2 for a single wait; Pungs 2/4 and 4/8; Kongs 8/16/32; Chows 0; valuable pairs 2,
  and 4 for a double-wind pair; bonus tiles 4; every double and its count, including one suit only as 3;
  limit 1,000 (the 1,472 and 1,280 examples are capped); the six limit hands; 2,000 to start; every
  loser pays the winner; losers settle the difference; every payment with East doubled (in the
  demonstration, West pays East 8, North pays East 16 and North pays West 4, which is consistent).
- **Glossary**: all 39 definitions agree with the rules (apart from F11).
- **Coach text**: every `illegal.<RULE-ID>` message states the rule it is keyed to; the claim, setup,
  scoring and discard templates and the inline reasons agree with CC-CLAIM-_, CC-SETUP-_, CC-KONG-* and
  CC-WALL-EXHAUSTED.

## Owner spot-check

Read [Module 8](spot-check/m8-scoring-and-winning.md) in full and the "Test-out" section of
[Module 7](spot-check/m7-beginner-strategy.md) (generated from the corrected content, with the
engine's answer to every exercise), and the findings F1 to F13. The
[Module 5 pack](spot-check/m5-understanding-gameplay.md) is there if you want it, but it is out of
scope (decision of 2026-12-30). Record
anything you find here; a finding of yours that I missed is a sign to widen the review.

| #   | Where                | Finding                                             | Decision |
| --- | -------------------- | --------------------------------------------------- | -------- |
| —   | M8 pack, M7 test-out | None reported by the owner at sign-off (2026-12-30) | —        |

**Decisions on O1 to O7** (owner, 2026-12-29): **O1** and **O3** applied as recommended. m5-l3 now
reads "Why? A Chow is the easiest set to make, so it may only take the place of your own draw. From
the player before you, nobody misses a turn: you were about to play anyway." m2-l6 now reads "…is
worth extra: you will see how much in Module 8." O2 and O4 to O7: kept as written, as recommended;
the owner asked for no change.
**Test-out answers** (owner, 2026-12-30): two Chinese Classical test-out answers disagreed with
the engine; the owner ruled the engine right. **m7-t-q7** (c4 c5 c6 b1 b2 b3 d7 d8 d9 b5 b5 c2 c3):
the waits are the 1, 4 **and 7** of Characters (with the 7, the tiles regroup as 2-3-4 and 5-6-7);
the hint now adds "Then try regrouping 2-3 with 4-5-6." **m8-t-q2**: 20 for going out + 4 for the
exposed East Pung + 2 for the Green Dragon pair = 26, doubled twice = **104**, not 112. The content
lint now checks every module's test-out answers against the engine, not only Hong Kong's.
**Spot-check scope** (owner, 2026-12-30): the owner will read the
[Module 8 pack](spot-check/m8-scoring-and-winning.md) in full and the test-out section of the
[Module 7 pack](spot-check/m7-beginner-strategy.md) (from m7-t-q1). Module 5 is not spot-checked:
it is turns and claims, plainer, and covered by the AI review, the content lint and the end-to-end
tests. T187 stays open until this spot-check is done and its findings are recorded above.
**P2** (owner, 2026-12-30): kept as a known open item. The ⚠ Source check note in the Rules
Reference stays; T187 does not depend on it, because it checks the lessons against the reference,
not the reference against the book.
**Decisions on P1 to P3** (owner, 2026-12-29): **P1** and **P3** made, as Rules Reference v1.0.2
(no rule changed). **P2** is still open: the scoring values have not been checked against the book.

## Sign-off

- [x] Owner spot-check complete: Module 8 in full and the Module 7 test-out (2026-12-30)
- [x] Open decisions O1 to O7 settled and applied (2026-12-29)
- [x] Rules Reference proposals P1 to P3 decided (P1 and P3 made; P2 kept as a known open item, 2026-12-30)
- [x] Approved: the course content agrees with the Rules Reference (T187 done)

Approved by: Product owner Date: 2026-12-30

## Validation (2026-12-29, after the fixes)

All passed after the fixes: content lint and unit tests (`npm test`: 383 tests in 48 files, coverage
thresholds met), `npm run test:sim` (2), lint, typecheck, build, and the full Playwright suite (255
passed, 200 skipped by project, exit code 0), including the specs that assert lesson text.
