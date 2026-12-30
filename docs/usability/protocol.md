# Usability Test Protocol: Mahjong Academy

**Status**: Ready to run · **Version**: 1.0 (2026-12-29) · **Owner**: product owner
**Measures**: SC-001, SC-002, SC-004, SC-005, SC-006, SC-007 and SC-014 in
[spec.md](../../specs/001-mahjong-learning-platform/spec.md)

The automated tests show that the app works. This protocol checks whether it _teaches_: that a
person who has never played Mahjong can finish the course and feel ready to play. These success
criteria can only be measured with real learners.

## 1. Participants

### Who to recruit

- **10 participants** in all. SC-001 is "9 of 10", so 10 is the minimum; recruit 12 to allow for
  drop-outs.
- **No Mahjong experience.** Use the screener below. Anyone who has played any form of Mahjong,
  including the solitaire tile-matching game, is excluded. They would recognise the tiles, which
  inflates SC-001 and SC-004.
- **A mix of devices**: at least 3 on a phone, 2 on a tablet and 3 on a laptop or desktop.
- **A mix of ages and backgrounds**: at least 2 aged over 60 and at least 2 who don't play card or
  board games regularly. Don't recruit only people who work in tech.
- Where possible, include at least one person who uses a screen reader or the keyboard only, and
  one who has reduced motion turned on.

### Screener (all answers must qualify)

1. Have you ever played Mahjong, in person or online, including tile-matching "Mahjong solitaire"?
   **No** qualifies.
2. Can you name any Mahjong tiles? **No** qualifies (accept "I think there are dragons").
3. Have you watched a full game of Mahjong? **No** qualifies; "a few minutes" is acceptable.
4. Can you take part in a session of about 2 hours, plus 3 to 4 hours of learning at home over
   about two weeks? **Yes** qualifies.

### Ethics and consent

- Explain the purpose ("we are testing the app, not you"), how long it takes, what is recorded
  (screen and voice, if they agree) and that they can stop at any time without giving a reason.
- The app itself collects nothing (FR-047). Session notes use participant codes (P01 to P12),
  never names. Delete recordings once the findings are written up.
- Offer the agreed thank-you payment whether or not they finish.

## 2. Structure

| Part                                                    | Where                                     | Time                 | Measures               |
| ------------------------------------------------------- | ----------------------------------------- | -------------------- | ---------------------- |
| A. First visit                                          | Moderated, in person or by video          | 5 min                | SC-001                 |
| B. Modules 1–3 with checks                              | Moderated                                 | 75 min               | SC-004, SC-005         |
| C. Modules 4–8                                          | At home, unmoderated, on their own device | 3–4 h over ≤ 2 weeks | SC-002                 |
| D. Final session: Module 6 check, practice hand, survey | Moderated                                 | 45 min               | SC-006, SC-007, SC-014 |

Use the production build, in a fresh browser profile (no saved progress). Turn off the dev flags:
a production build ignores `?unlock=all`, `?seed` and `?pace` (checked in T190).

### Facilitator rules

- **Don't help.** If asked, say "What would you try?" or "What does the screen suggest?". Note
  every question asked. The only exception is a technical fault; log it, fix it, and mark the
  task "assisted".
- Ask participants to **think aloud**.
- Note the time, every hesitation over 10 seconds, every wrong turn and every visit to the
  glossary or a hint.
- "Outside help" (SC-002, SC-007) means anything other than the app: a facilitator, another
  person, or a web search. Hints, the glossary, the Rules Reference and the coach inside the app
  are in-app guidance and are allowed.

## 3. Tasks and measures

### A. First visit (SC-001)

**Setup**: the browser is open on a blank tab. Give them the app's address on a card.

**Script**: "Please open this address. Tell me as soon as you can what this site is for, then do
whatever you think you should do first."

**Measure**: start the timer when the page has loaded.

- **Pass** if, within **30 seconds** and with no help, they (a) say in their own words that it
  teaches Mahjong (any phrasing like "learn to play Mahjong" or "a Mahjong course"), **and**
  (b) open the first lesson ("What is Mahjong?").
- Record the time to each of (a) and (b) and their exact words.

**Threshold**: **at least 9 of 10** pass.

### B. Modules 1–3 with post-module checks (SC-004, SC-005)

Ask them to work through Modules 1, 2 and 3 as they would at home. Don't time individual lessons,
but note any lesson that takes more than 10 minutes or where they get stuck.

**After Module 2: tile categories (SC-004).** Close the app. Show the 20 tiles in
[Appendix A](#appendix-a-tile-category-check-sc-004) one at a time, in that order, on printed cards
or as images, with no names on them. Ask: "Which kind of tile is this?"

- Accept the category in their own words: _Characters_ (or "the Chinese-number suit"), _Bamboo_,
  _Dots_ (or "circles"), _Wind_, _Dragon_, _Flower_, _Season_. Also accept the broader group where
  it is enough to identify it ("an honor tile, a Wind").
- The exact tile name (for example "Five of Dots") is not required.

**Threshold**: each participant names **at least 18 of 20** (90%) correctly, **and** at least 8 of
10 participants meet that.

**After Module 3: building sets (SC-005).** Reopen the app and go to the M3 exercise "Valid or
not?" (`/learn/m3/m3-l5-valid-or-not`). Ask them to build, one at a time: **a Pair, a Chow, a Pung
and a Kong**.

- Count the attempts for each set (a press of "Check set" is one attempt).
- **Pass** for a set if it is accepted on the first or second attempt.

**Threshold**: each participant passes **all four** sets, **and** at least 8 of 10 participants
meet that.

### C. Modules 4–8 at home (SC-002)

Send them home to finish the curriculum within two weeks, on their own device. Ask them to keep a
short diary: the date, which lessons they did, anything confusing, and whether they asked anyone
for help or looked anything up outside the app.

**Measure**: at the final session, open the **Progress** screen together and record the number of
completed lessons. Compare their diary with their account of any outside help.

- **Complete** means all eight modules show as completed (or tested out) on the Progress screen.
- **Without outside help** means no help from another person and no outside search, by their
  diary and their answer to survey question 6.

**Threshold**: **at least 80%** of participants complete the curriculum without outside help.

### D. Final session (SC-006, SC-007, SC-014)

**Module 6 check: complete or not (SC-006).** Close the app. Show the 10 hands in
[Appendix B](#appendix-b-complete-or-not-check-sc-006) one at a time, as printed tile images.
Ask: "Is this a complete winning hand? Yes or no?"

**Threshold**: each participant judges **at least 8 of 10** correctly, **and** at least 8 of 10
participants meet that.

**A practice hand (SC-007).** Open **Practice** and ask them to play one hand to the end. Coaching
on, normal speed, no facilitator help.

- **Pass** if the hand ends in a **win** (theirs or an opponent's) or a **drawn hand** (the wall
  runs out), using only in-app guidance (hints, the coach, the Why? links, the glossary).
- Record the time taken, the hints used, any illegal move they tried (and whether the explanation
  helped), and any claim decisions.
- A participant who has not finished the curriculum still plays the hand, but is excluded from the
  SC-007 count, which is "participants who finish the curriculum".

**Threshold**: **at least 80%** of those who finished the curriculum finish the hand.

**Readiness survey (SC-014).** On paper or in a form with no names:

1. "I would feel ready to sit down at a real Chinese Classical Mahjong table." (1 = strongly
   disagree … 5 = strongly agree)
2. "The lessons explained _why_, not only _what_." (1–5)
3. "I always knew what to do next." (1–5)
4. Which lesson was the hardest, and why?
5. What, if anything, would you still want to learn before playing with real people?
6. Did you ask anyone for help, or look anything up outside the app? If so, what? (yes/no + text)

**Threshold**: **at least 80%** answer **4 or 5** to question 1.

## 4. Results

Record each participant on one row, then work out each criterion.

| Code | Device | A: time / pass | B: SC-004 score | B: SC-005 attempts (Pr/Ch/Pu/Ko) | C: completed? help? | D: SC-006 score | D: hand result | Survey Q1 |
| ---- | ------ | -------------- | --------------- | -------------------------------- | ------------------- | --------------- | -------------- | --------- |
| P01  |        |                | /20             |                                  |                     | /10             |                |           |

| Criterion | Threshold                                    | Result | Pass? |
| --------- | -------------------------------------------- | ------ | ----- |
| SC-001    | ≥ 9 of 10 pass task A                        |        |       |
| SC-002    | ≥ 80% complete without outside help          |        |       |
| SC-004    | ≥ 90% per person, for ≥ 8 of 10              |        |       |
| SC-005    | all four sets in ≤ 2 attempts, for ≥ 8 of 10 |        |       |
| SC-006    | ≥ 8 of 10 per person, for ≥ 8 of 10          |        |       |
| SC-007    | ≥ 80% of finishers complete a hand           |        |       |
| SC-014    | ≥ 80% answer 4 or 5                          |        |       |

**If a criterion fails**, list the lessons and screens behind it (from the notes, hints used and
the survey), change the content or the interface, and retest that part with at least 5 new
participants. Every change to lesson content must still agree with the Rules Reference and pass
the content lint (contracts/learning-content.md).

Write the findings up as `docs/usability/results-<date>.md`.

## Appendix A: tile category check (SC-004)

Show the tiles in this order. The answer key is for the facilitator only.

| #   | Tile                            | Category                            |
| --- | ------------------------------- | ----------------------------------- |
| 1   | Five of Dots                    | Dots (suit)                         |
| 2   | West Wind                       | Wind (honor)                        |
| 3   | Plum (Flower 1)                 | Flower (bonus)                      |
| 4   | Two of Bamboo                   | Bamboo (suit)                       |
| 5   | Red Dragon                      | Dragon (honor)                      |
| 6   | Seven of Characters             | Characters (suit)                   |
| 7   | Bamboo (Flower 4)               | Flower (bonus): not the Bamboo suit |
| 8   | One of Bamboo (drawn as a bird) | Bamboo (suit)                       |
| 9   | North Wind                      | Wind (honor)                        |
| 10  | Nine of Dots                    | Dots (suit)                         |
| 11  | Winter (Season 4)               | Season (bonus)                      |
| 12  | White Dragon                    | Dragon (honor)                      |
| 13  | Three of Characters             | Characters (suit)                   |
| 14  | Eight of Bamboo                 | Bamboo (suit)                       |
| 15  | Green Dragon                    | Dragon (honor)                      |
| 16  | One of Dots                     | Dots (suit)                         |
| 17  | Spring (Season 1)               | Season (bonus)                      |
| 18  | East Wind                       | Wind (honor)                        |
| 19  | One of Characters               | Characters (suit)                   |
| 20  | South Wind                      | Wind (honor)                        |

## Appendix B: complete-or-not check (SC-006)

All 14 tiles are concealed. Each answer was checked with the rules engine (`analyzeHand`), so the
key agrees with what the app teaches. Shorthand: c = Characters, b = Bamboo, d = Dots, followed by
the rank; E S W N = the Winds; Rd Gd Wd = the Red, Green and White Dragons.

| #   | Hand                                            | Complete? | Why (for the facilitator)                     |
| --- | ----------------------------------------------- | --------- | --------------------------------------------- |
| 1   | b1 b2 b3 · b4 b5 b6 · c7 c8 c9 · d2 d2 d2 · E E | **Yes**   | Three Chows, a Pung, a pair                   |
| 2   | b1 b2 b3 · b4 b5 b7 · c7 c8 c9 · d2 d2 d2 · E E | No        | 4-5-7 is not a set                            |
| 3   | c1 c1 c1 · c5 c6 c7 · d3 d4 d5 · Rd Rd Rd · W W | **Yes**   | Two Pungs, two Chows, a pair                  |
| 4   | c1 c1 c1 · c5 c6 c7 · d3 d4 d5 · Rd Rd Rd · W N | No        | West and North are not a pair                 |
| 5   | b2 b3 b4 · b2 b3 b4 · d6 d7 d8 · d6 d7 d8 · S S | **Yes**   | Four Chows (repeats are allowed) and a pair   |
| 6   | b8 b9 b1 · c2 c3 c4 · d5 d6 d7 · Gd Gd Gd · N N | No        | 8-9-1 is not a Chow: ranks do not wrap around |
| 7   | d1 d1 d2 d2 d3 d3 · d7 d8 d9 · c4 c4 c4 · Wd Wd | **Yes**   | 1-2-3 of Dots twice, a Chow, a Pung, a pair   |
| 8   | d1 d1 d2 d2 d3 d4 · d7 d8 d9 · c4 c4 c4 · Wd Wd | No        | 1-1-2-2-3-4 doesn't split into two sets       |
| 9   | E E E · S S S · W W W · N N N · c5 c5           | **Yes**   | Four Wind Pungs and a pair                    |
| 10  | E E E · S S S · W W W · N N · c5 c5 c6          | No        | N N and c5 c5 c6 are not sets                 |

Show the tiles without the dots (·) that separate the sets here: the participant has to find the
sets themselves.

## Addendum: Hong Kong (feature 002, SC-HK-005, SC-HK-006)

Run this with participants who have finished Modules 1–6 and then the Hong Kong module (or tested
out of it). It is a separate session of about 30 minutes, after the main protocol or on its own.

### Tasks

| Task | What the participant does                                                                                                  | Measure                                     | Criterion |
| ---- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------- |
| HK-A | For each of the 10 hands in Appendix C, says "valid win" or "not a valid win". They may count aloud, with no app help      | Correct verdicts out of 10                  | SC-HK-005 |
| HK-B | For each of the 5 hands in Appendix D, says the total faan                                                                 | Totals exactly right out of 5               | SC-HK-005 |
| HK-C | Opens `/practice`, chooses Hong Kong and plays one hand to its end (a win or a drawn hand), using only the in-app guidance | Finished without help from the facilitator? | SC-HK-006 |

Show each hand on a card or a screen, with how it was won, the seat and the prevailing wind
(always East), and any Flowers or Seasons. As in the main protocol, the facilitator does not help;
if the participant is stuck for 2 minutes on HK-C, note the screen and the question, then help, and
record the task as "with help".

### Results

| Code | HK-A /10 | HK-B /5 | HK-C finished alone? | Notes |
| ---- | -------- | ------- | -------------------- | ----- |
| H01  |          |         |                      |       |

| Criterion | Threshold                                                         | Result | Pass? |
| --------- | ----------------------------------------------------------------- | ------ | ----- |
| SC-HK-005 | ≥ 8 of 10 in HK-A **and** ≥ 4 of 5 in HK-B, per person, for ≥ 80% |        |       |
| SC-HK-006 | ≥ 80% of those who finished the module finish HK-C alone          |        |       |

If a criterion fails, find the lessons behind it (the faan most often missed or added, and the
screens where HK-C stalled), change the content or the interface, and retest with at least 5 new
participants. Changed content must still agree with the Hong Kong Rules Reference and pass the
content lint.

## Appendix C: valid win or not (SC-HK-005)

Every verdict and faan count below was computed by the rules engine under the Hong Kong rules
(`judgeWin`, 2026-12-29), so the key agrees with what the app teaches. The prevailing wind is East.
Shorthand as in Appendix B; "exposed" sets were claimed; Plum, Orchid and Chrysanthemum are
Flowers 1, 2 and 3.

| #   | Hand (concealed · exposed)                  | Won by, seat, bonus             | Valid win? | Why (for the facilitator)                                         |
| --- | ------------------------------------------- | ------------------------------- | ---------- | ----------------------------------------------------------------- |
| 1   | c2 c3 c4 c5 c6 c7 b3 b4 b5 d6 d7 d8 d2 d2   | Discard, South, none            | **Yes**    | All Chows 1, concealed 1, no Flowers or Seasons 1: 3 faan         |
| 2   | c2 c3 c4 b3 b4 b5 d6 d7 d8 d2 d2 · c5 c6 c7 | Discard, South, none            | No         | Complete, but 2 faan: the exposed Chow ends the concealed faan    |
| 3   | b1 b2 b3 b4 b5 b6 b7 b8 b9 E E · Rd Rd Rd   | Discard, South, none            | **Yes**    | Mixed one suit 3, Red Dragon Pung 1, no bonus 1: 5 faan           |
| 4   | c1 c2 c4 c5 c6 c7 b3 b4 b5 d6 d7 d8 d2 d2   | Discard, South, none            | No         | Not complete: 1-2-4 is not a set                                  |
| 5   | c2 c3 c4 b3 b4 b5 d6 d7 d8 d2 d2 · c9 c9 c9 | Self-draw, South, Chrysanthemum | No         | Self-drawn 1 only: Chrysanthemum is West's Flower; 1 faan         |
| 6   | c2 c2 c2 b5 b5 b5 d7 d7 d7 N N · d8 d8 d8   | Discard, South, Plum            | **Yes**    | All Pungs 3                                                       |
| 7   | S S S c3 c4 c5 b6 b7 b8 d2 d3 d4 Wd Wd      | Discard, South, Plum            | No         | South Wind Pung 1, concealed 1: 2 faan; Plum is East's Flower     |
| 8   | S S S c3 c4 c5 b6 b7 b8 d2 d3 d4 Wd Wd      | Self-draw, South, Plum          | **Yes**    | The same hand self-drawn: 2 + self-drawn 1 = 3 faan               |
| 9   | c1 c9 b1 b9 d1 d9 E S W N Rd Gd Wd Wd       | Discard, West, none             | **Yes**    | Thirteen Orphans: a limit hand, 10 faan                           |
| 10  | c6 c7 c8 b2 b3 b4 d3 d4 d5 Gd Gd · E E E    | Discard, East, Plum             | **Yes**    | East Wind Pung for East in the East round 2, own Flower 1: 3 faan |

## Appendix D: count the faan (SC-HK-005)

Computed by the rules engine under the Hong Kong rules (2026-12-29). The prevailing wind is East.

| #   | Hand (concealed · exposed)                  | Won by, seat, bonus          | Faan                                                                                  | Total              |
| --- | ------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------- | ------------------ |
| 1   | c3 c4 c5 c6 c7 c8 b1 b2 b3 d4 d5 d6 b8 b8   | Self-draw, North, none       | All Chows 1, no bonus 1, concealed 1, self-drawn 1                                    | **4**              |
| 2   | b1 b2 b3 b4 b5 b6 b7 b8 b9 b9 b9 · b2 b2 b2 | Discard, East, none          | Pure one suit 7, no bonus 1                                                           | **8**              |
| 3   | Gd Gd Gd Wd Wd Wd Rd Rd d3 d4 d5 · c1 c2 c3 | Discard, West, Chrysanthemum | Small three Dragons 5, own Flower 1                                                   | **6**              |
| 4   | d1 d1 d1 d4 d4 d4 d9 d9 d9 W W · Gd Gd Gd   | Discard, South, Summer       | All Pungs 3, mixed one suit 3, Green Dragon Pung 1, own Season 1                      | **8**              |
| 5   | Rd Rd Rd Gd Gd Gd Wd Wd Wd c4 c4 c5 c6 c7   | Self-draw, East, Plum        | Great three Dragons 8, mixed one suit 3, own Flower 1, concealed 1, self-drawn 1 = 14 | **10** (the limit) |

Count a total as right only if it is exactly the number in the last column; for hand 5, 14 is not
right (the participant should cap it at 10).
