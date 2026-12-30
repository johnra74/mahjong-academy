# Feature Specification: Hong Kong Mahjong Rule Set

**Feature Branch**: `002-hong-kong-rules`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Add support for Hong-kong style rule"

## Overview

Mahjong Academy teaches Chinese Classical Mahjong (feature 001). Many learners will actually sit
down at a **Hong Kong Mahjong** table, the style most widely played in Hong Kong, Southern China
and Chinese communities around the world. It uses the same 144 tiles and the same turn-by-turn
play, but a different way of scoring: hands are counted in **faan** (番, "doubles"), a hand needs
a minimum number of faan before it may be declared a win, and payments follow a faan table rather
than points with doubles.

This feature adds Hong Kong Mahjong as a **second, separately selectable rule set**. Learners can
learn what is different, practise and play whole games under Hong Kong rules, and read a Hong Kong
Rules Reference. Chinese Classical stays exactly as it is. The two variants are never mixed on one
screen, in one hand or in one explanation (constitution Article III).

## Clarifications

### Session 2026-12-29

- Q: Which Hong Kong house rules should be the standard? → A: Minimum 3 faan, faan limit 10,
  "half-shooter" payment (discarder pays double, the other two single; self-draw: all three pay
  double).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choose the Hong Kong rules and play a hand (Priority: P1)

A learner who has finished (or tested out of) the Chinese Classical basics, or who already knows
how to draw, discard and claim, switches the rule set to Hong Kong and plays a coached practice
hand. The table, the computer players, the hints, the claim prompts and the end-of-hand result all
follow Hong Kong rules, and the screen shows clearly which rules are in force.

**Why this priority**: It is the smallest slice that delivers the feature's value: a learner can
practise the game they will actually meet. It also forces the core of the work, a complete Hong
Kong rule set that the engine, the coach and the computer players all obey.

**Independent Test**: Select Hong Kong in Practice, play a hand to the end with coaching on, and
check that every legality decision, the winning check (including the minimum faan) and the result
follow the Hong Kong Rules Reference.

**Acceptance Scenarios**:

1. **Given** a learner on the Practice screen, **When** they choose "Hong Kong" as the rule set,
   **Then** a new hand starts under Hong Kong rules, and the table shows "Hong Kong rules" in its
   heading and in every hint and coach message that refers to a rule.
2. **Given** a Hong Kong hand where the learner holds a complete hand worth less than the minimum
   faan, **When** they try to declare a win, **Then** the win is refused and the coach explains
   that the hand is complete but worth only N faan, below the minimum of M, and names patterns that
   would raise it.
3. **Given** a Hong Kong hand, **When** the learner wins, **Then** the result lists each faan
   pattern with its value and rule, the total faan (capped at the limit), and what each other
   player pays.
4. **Given** a Hong Kong practice hand in progress, **When** the learner reloads the page, **Then**
   the hand resumes under Hong Kong rules.
5. **Given** a learner who switches back to Chinese Classical, **When** a new hand starts, **Then**
   it follows Chinese Classical rules only, and their Hong Kong hand in progress is kept to resume
   later.

---

### User Story 2 - Learn what Hong Kong does differently (Priority: P1)

A learner works through a short "Hong Kong Mahjong" module that teaches only the differences from
what they already know: faan instead of points, the minimum faan, the common faan patterns, limit
hands, how payment works, and the Hong Kong customs for the dealer and for two players claiming the
same discard. Each lesson has the usual explanation, demonstration, hands-on exercise and knowledge
check.

**Why this priority**: Without it the Hong Kong table is a black box. Learners need to understand
why a complete hand may still not be a win, and how to count faan, before the practice table makes
sense. It builds on the existing curriculum rather than repeating it.

**Independent Test**: Complete the module and its checks. Every answer and worked example is
confirmed by the Hong Kong rule set, and none states a Chinese Classical rule as if it applied.

**Acceptance Scenarios**:

1. **Given** a learner who has completed the Chinese Classical lessons on sets and winning hands
   (Modules 1–6), **When** they open the Hong Kong module, **Then** it is available, and each
   lesson opens with a short "what's the same, what's different" summary.
2. **Given** a learner who has not completed those lessons, **When** they open the Hong Kong
   module, **Then** they see which lessons unlock it, plus the option to test out of them.
3. **Given** a faan-counting exercise, **When** the learner enters a wrong total, **Then** the
   feedback names the first pattern they missed or miscounted and its value, and lets them try
   again.
4. **Given** a "win or not?" exercise, **When** a hand is complete but below the minimum faan,
   **Then** the correct answer is "not a valid win", with the explanation showing its faan count.
5. **Given** a learner who passes the module's knowledge checks, **When** they return to the
   curriculum, **Then** the module shows as completed and their Chinese Classical progress is
   unchanged.

---

### User Story 3 - Play a full Hong Kong game (Priority: P2)

A learner starts a full four-wind game, or an East-round-only game, under Hong Kong rules against
three computer players. Totals carry from hand to hand, the deal rotates by the Hong Kong rules,
and final standings appear at the end.

**Why this priority**: It completes the journey to "ready to sit at a Hong Kong table", but
depends on Story 1's rule set and Story 2's understanding.

**Independent Test**: Play an East-round Hong Kong game to the end with the fast pace. Check the
between-hands screen (each hand's payments, running totals, the next dealer and the round wind),
the dealer rotation, and that the running totals equal the sum of the payments.

**Acceptance Scenarios**:

1. **Given** the Play screen, **When** the learner chooses Hong Kong and a game length, **Then**
   the game starts under Hong Kong rules and says so on the table and on the between-hands screen.
2. **Given** a Hong Kong hand ends in a win, **When** the between-hands screen appears, **Then** it
   shows the winner's faan breakdown, each player's payment, and the running totals.
3. **Given** a Hong Kong hand ends with the wall exhausted, **When** the next hand starts, **Then**
   the dealer and round wind follow the Hong Kong Rules Reference.
4. **Given** a Hong Kong game in progress and a Chinese Classical game in progress, **When** the
   learner opens Play, **Then** both can be resumed separately, each under its own rules.

---

### User Story 4 - Read and compare the rules (Priority: P3)

A learner opens the Rules Reference and can read the full Hong Kong rules, or a side-by-side
summary of what is the same and what is different from Chinese Classical. Every rule cited by a
coach message or a scoring line links to its place in the right reference.

**Why this priority**: It supports the other stories and answers "but my family plays it like
this" questions, but it is not needed to practise or play.

**Independent Test**: From a Hong Kong scoring line or an illegal-move explanation, follow the
"Why?" link and land on the matching Hong Kong rule, never the Chinese Classical one.

**Acceptance Scenarios**:

1. **Given** the Rules screen, **When** the learner chooses Hong Kong, **Then** they see the Hong
   Kong Rules Reference, with its own contents list and worked examples.
2. **Given** the comparison page, **When** the learner reads it, **Then** each difference is
   listed with both variants' rule in plain English (for example, "Minimum to win: Chinese
   Classical, none; Hong Kong, 3 faan").
3. **Given** a coach message at a Hong Kong table, **When** the learner opens "Why?", **Then** it
   links to the Hong Kong rule it cites.

---

### Edge Cases

- **A complete hand below the minimum faan**: it cannot be declared as a win, by the learner or a
  computer player. The learner is told why. Computer players never attempt it, and never claim a
  discard for a win that would fall below the minimum.
- **Two or more players claim the same discard for a win**: settled by the Hong Kong rule recorded
  in the Rules Reference (see FR-HK-006), never by the Chinese Classical rule.
- **A hand worth more than the faan limit**: it is paid at the limit, and the breakdown says it
  was capped.
- **Limit hands** (for example, Thirteen Orphans): recognised and paid at the limit even though
  they don't follow four sets and a pair.
- **Switching rule set in the middle of a hand or game**: not allowed once the learner has started
  playing. In Play, the choice is locked while a game is open. In Practice, it is locked from the
  learner's first discard or claim until the hand ends or a new one starts, and it stays open on
  the resume screen (FR-HK-016). Any hand or game in progress under the other rule set is kept.
- **Lessons and exercises outside the Hong Kong module**: they always use Chinese Classical rules,
  whatever rule set the learner last chose for Practice or Play. They never change with that choice.
- **Saved data from before this feature**: games and practice hands saved earlier load as Chinese
  Classical without any loss or notice.
- **Bonus tiles**: Flowers and Seasons are scored by the Hong Kong rules (as faan), not as
  Chinese Classical bonus points.

## Requirements *(mandatory)*

### Functional Requirements

**Rule set and authority**

- **FR-HK-001**: The system MUST offer Hong Kong Mahjong as a second rule set alongside Chinese
  Classical, for four players with the standard 144 tiles, including Flowers and Seasons.
- **FR-HK-002**: Every Hong Kong rule MUST be written down in a separate **Hong Kong Rules
  Reference**: setup, dealing, bonus tiles, turn order, claims and priority, Kongs, robbing a
  Kong, the exhausted wall, the minimum faan, every faan pattern and its value, limit hands, the
  faan limit, the payment table, who pays, and dealer rotation. The product owner MUST approve it
  before any Hong Kong scoring is built (constitution III.7, as for feature 001).
- **FR-HK-003**: Where Hong Kong play varies by house or region, the Hong Kong Rules Reference MUST
  record one chosen option as an explicit product decision. The house rules are:
  a **minimum of 3 faan** to win; a **faan limit of 10**; and **"half-shooter" payment**,
  where on a win from a discard the discarder pays double and the other two players pay single,
  and on a self-draw all three pay double. The payment table and these values MUST be checked
  against a published source when the Rules Reference is written.
- **FR-HK-004**: The Hong Kong Rules Reference MUST include at least 30 worked examples, covering
  every faan pattern, every limit hand, the minimum-faan check, the limit cap and each payment case
  (a win on a discard, a self-draw, and a win by robbing a Kong). The automated checks MUST
  reproduce all of them exactly.
- **FR-HK-005**: Hong Kong legality, hand evaluation, faan counting and payment MUST come from the
  same single authoritative rules component that already serves Chinese Classical, as a separate,
  independently selectable rule set (feature 001 FR-004 and FR-005). Lessons, exercises, hints,
  computer players and both tables MUST use it, so instruction and play cannot disagree.
- **FR-HK-006**: When more than one player claims the same discard to win, the outcome MUST follow
  the Hong Kong Rules Reference. The default is that only the claimant nearest in turn order after
  the discarder wins (the "head bump" rule).
- **FR-HK-007**: Rules from Chinese Classical, Japanese Riichi, American or other variants MUST NOT
  appear in a Hong Kong hand, game, lesson, hint or explanation, and Hong Kong rules MUST NOT appear
  in Chinese Classical ones.

**Winning and scoring**

- **FR-HK-008**: A complete hand MUST reach the minimum faan set in the Rules Reference before it
  can be declared a win, whether on a discard, by self-draw or by robbing a Kong. A refused
  declaration MUST be explained with the hand's faan count and the minimum.
- **FR-HK-009**: The faan total MUST be shown as a breakdown, one line per pattern, with its value
  and a link to its rule. A total above the faan limit MUST be capped, and the breakdown MUST say
  it was capped.
- **FR-HK-010**: Payment MUST follow the Hong Kong payment table and the "who pays" rules in the
  Rules Reference, for a win on a discard, a self-draw and a win by robbing a Kong. A drawn hand
  MUST result in no payment.
- **FR-HK-011**: The dealer and the round wind MUST rotate as the Hong Kong Rules Reference says,
  after a win by the dealer, a win by another player, and a drawn hand.

**Learning content**

- **FR-HK-012**: The curriculum MUST include a "Hong Kong Mahjong" module that teaches only the
  differences from Chinese Classical: faan and the minimum to win, the common faan patterns, limit
  hands and the limit, payment, the dealer and rotation, and claims where the rules differ. It MUST
  use the same lesson structure (objectives, explanation, demonstration, exercise, knowledge check)
  and the same 80% pass mark.
- **FR-HK-013**: The module MUST unlock once the learner has completed or tested out of Modules 1–6
  of the Chinese Classical curriculum. It MUST be outside the Chinese Classical "curriculum
  complete" count, so existing learners' completion is unchanged.
- **FR-HK-014**: The module MUST include at least: a faan-counting exercise, a "valid win or not?"
  exercise that includes complete hands below the minimum, and a payment exercise. All of them are
  graded by the Hong Kong rule set, and every authored answer is checked against it automatically.
- **FR-HK-015**: Every Hong Kong term (faan, minimum faan, limit, the pattern names) MUST be
  explained where it first appears and added to the glossary, with English and Chinese names, and
  marked as Hong Kong only.

**Practice, play and reference**

- **FR-HK-016**: Practice and Play MUST let the learner choose the rule set before starting a hand
  or game. The current rule set MUST be visible on the table at all times, in words, not only by
  color. Once a game is under way, or once the learner has discarded or claimed in a practice hand, the
  choice MUST be locked until it ends or a new one is started, with the reason shown (owner
  decision, 2026-12-30).
- **FR-HK-017**: The coach MUST give Hong Kong-aware advice at a Hong Kong table: the hand's
  current faan potential, whether a claim would still leave a path to the minimum, and hints that
  name Hong Kong patterns. All advice is explained in plain English.
- **FR-HK-018**: Computer players at a Hong Kong table MUST follow Hong Kong rules, including the
  minimum faan, and play at least as competently as they do under Chinese Classical rules:
  of the hands in which a computer player reaches a ready hand that could win with enough faan,
  it MUST win at least as large a share as under Chinese Classical, and at most 35% of Hong Kong
  hands may end in a draw. The share is measured over single seeded hands, as the Chinese
  Classical baseline (41.4%) was; full-game figures are reported, not required (owner decision,
  2026-12-30).
- **FR-HK-019**: A Hong Kong practice hand and a Hong Kong game MUST be saved and resumed
  separately from Chinese Classical ones. The rule-set choice MUST be remembered across sessions.
- **FR-HK-020**: The Rules screen MUST offer the Hong Kong Rules Reference and a comparison page
  listing every difference from Chinese Classical, side by side, in plain English. The existing
  variant aside (feature 001 FR-006) MUST link to them.
- **FR-HK-021**: Everything in this feature MUST meet the same accessibility, keyboard, small-screen,
  offline and privacy requirements as feature 001: no account, nothing sent anywhere, and works
  offline.

### Key Entities

- **Rule Set (Hong Kong)**: the second set of documented rules. Same tiles and turn structure;
  its own claim details, minimum faan, faan patterns and values, limit hands, faan limit, payment
  table and rotation rules.
- **Faan Pattern**: a named scoring feature of a winning hand (for example, all Pungs, one suit
  with honors, self-drawn), its faan value, the conditions under which it counts, and the patterns
  it excludes or replaces.
- **Faan Breakdown**: the result of evaluating a winning hand: the patterns that apply, each with
  its faan, the total, whether it was capped, and whether it meets the minimum.
- **Payment**: who pays the winner and how much, from the faan total and the way the hand was won.
- **Rule-Set Choice**: the learner's chosen rule set for Practice and for Play, remembered across
  sessions. A hand or game records the rule set it was started under.
- **Hong Kong Module**: the curriculum module of difference lessons, with its unlock rule and its
  own progress, kept apart from the Chinese Classical completion count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-HK-001**: The faan totals and payments match 100% of the worked examples in the approved
  Hong Kong Rules Reference (at least 30 examples).
- **SC-HK-002**: In at least 1,000 automatically simulated Hong Kong hands, no illegal action is
  accepted, no win below the minimum faan is accepted, and every hand ends in a valid win or a
  drawn hand.
- **SC-HK-003**: In at least 100 simulated Hong Kong games, the running totals always equal the sum
  of each hand's payments, and the dealer and round wind rotate as documented.
- **SC-HK-004**: No Chinese Classical rule, term or score appears in any Hong Kong lesson, hint,
  explanation or result, and the reverse: 0 cross-variant statements found by the content review.
- **SC-HK-005**: After the Hong Kong module, test participants correctly decide "valid win or not"
  (including the minimum faan) for at least 8 of 10 hands, and count the faan of at least 4 of
  5 common winning hands to within the correct total.
- **SC-HK-006**: At least 80% of participants who finish the Hong Kong module go on to finish a
  Hong Kong practice hand using only in-app guidance.
- **SC-HK-007**: Every existing Chinese Classical check still passes unchanged, and learners'
  existing progress, saved hands and games are kept 100% intact after the update.
- **SC-HK-008**: Every new screen and state passes the same WCAG 2.1 AA, keyboard-only and
  320-pixel-wide checks as the rest of the app.

## Assumptions

- **The variant meant is Hong Kong Old Style** (港式麻雀, faan-based scoring with a minimum to
  win). Newer commercial variants with different tile sets or point systems are out of scope.
- **Learners reach Hong Kong through Chinese Classical.** The shared basics (tiles, sets, turns,
  claims) are not taught twice: the Hong Kong module teaches the differences and relies on Modules
  1–6. A learner who wants to start with Hong Kong can test out of those modules.
- **Lessons outside the Hong Kong module stay Chinese Classical**, so the main curriculum,
  its progress and its completion stay exactly as they are.
- **The authoritative source** for the Hong Kong Rules Reference is chosen by the product owner
  during planning; widely published Hong Kong Old Style rules are the starting point, with house
  options recorded as decisions (FR-HK-003).
- **Strategy lessons** (Module 7) are not rewritten for Hong Kong. The coach's Hong Kong hints
  cover the main strategic difference: aiming for enough faan.
- **Out of scope**: other variants (Riichi, American, Taiwanese 16-tile), money or gambling
  references (payments are shown as points only), online multiplayer, and mixed-variant games.
- **Depends on** feature 001's rules component, game engine, coach, lesson framework, tables,
  persistence and Rules screen being complete. Feature 001's T187 content review is still open,
  and it does not block this work.
