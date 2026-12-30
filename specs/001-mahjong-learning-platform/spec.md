# Feature Specification: Mahjong Academy Learning Platform

**Feature Branch**: `001-mahjong-learning-platform`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Build an interactive, browser-based Mahjong learning platform that
takes a complete beginner from zero knowledge to playing a full game of Chinese Classical Mahjong.
It needs an eight-module curriculum (introduction, tiles, hand structure, setup, gameplay, winning
hands, beginner strategy, scoring), a coached practice table against three computer opponents,
guided assessment with progress tracking, a warm traditional-meets-modern design, and support for
desktop, tablet and mobile. Learn by playing, not just by reading." (The full brief, sections 1–12,
was supplied with the `/speckit-specify` command.)

## Clarifications

### Session 2026-12-28

- Q: Which scoring scheme is authoritative for Chinese Classical Mahjong? → A: Full traditional
  classical scoring as in A. D. Millington, *The Complete Book of Mah-Jongg*: points for sets,
  going out and bonus tiles; doubles for patterns; limit hands with a cap; the dealer paying and
  receiving double; and full settlement among all players (FR-003).
- Q: What is a "complete simulated game" in Play a Game? → A: A full four-wind game of at least
  16 hands, with the deal passing between seats, the round wind advancing and running scores, plus
  a shorter "East round only" option (FR-037, FR-037a).

## User Scenarios & Testing *(mandatory)*

The learner is the only actor: an anonymous visitor with no account. "Computer opponents" are part
of the system. The stories below follow the brief's delivery phases. Each one adds a usable slice on
top of the stories before it.

### User Story 1 - Meet the game and its tiles (Priority: P1)

A first-time visitor arrives, understands within moments that this is a place to learn Mahjong, and
starts at the beginning. Module 1 shows what Mahjong is, the objective, the four players around a
table, how a game flows, and what "completing a hand" means. Module 2 introduces every tile with a
large interactive picture: the three numbered suits (Characters 萬子, Bamboos 索子, Dots 筒子, ranks
1–9, four copies each), the honor tiles (four Winds, three Dragons) and the bonus tiles (Flowers and
Seasons). The learner selects tiles to see their English and Chinese names, category and purpose.
They then practice identifying categories, matching identical tiles, sorting tiles into suits, and
telling numbered tiles from honor tiles.

**Why this priority**: Every later concept depends on recognizing tiles. This slice also sets up the
app shell, navigation, learning dashboard and the tile set that all other stories reuse, and on its
own it is already a useful learning tool.

**Independent Test**: A tester with no Mahjong knowledge opens the app, completes Modules 1 and 2
without outside help, and then correctly names the category of 20 randomly shown tiles.

**Acceptance Scenarios**:

1. **Given** a first-time visitor on the home page, **When** the page loads, **Then** they see what
   the app teaches, who it is for, and one clear "Start learning" action that opens Module 1,
   Lesson 1.
2. **Given** the learner is viewing the tile gallery, **When** they select any tile (click, tap or
   keyboard), **Then** a detail panel shows the tile's English name, Chinese name, category, rank or
   identity, how many copies exist, and its role in play.
3. **Given** the "sort into suits" exercise, **When** the learner places a tile in the wrong group,
   **Then** the tile is not accepted, and a short explanation names the tile and says which group it
   belongs in and why. No penalty is applied.
4. **Given** the learner views the full tile set, **When** they count the tiles, **Then** exactly 144
   tiles are shown: 108 suit tiles, 16 Wind tiles, 12 Dragon tiles, 4 Flowers and 4 Seasons.
5. **Given** Module 1's table overview, **When** the learner views it, **Then** an illustrated table
   shows four seats labeled with their seat winds, the wall, and where discards go, with each
   element explained.

---

### User Story 2 - Build sets and recognize a winning hand (Priority: P1)

The learner works through Module 3 (Pairs, Chows, Pungs, Kongs) and Module 6 (the winning structure
of four sets plus one pair, waits, concealed vs. exposed sets, winning by self-draw vs. by claiming
a discard). They assemble sets themselves from a tray of tiles, find out why an invalid group is not
a set, judge whether hands are complete, and say which tiles would complete an almost-finished hand.
Each lesson ends with a knowledge check. Passing it unlocks the next lesson, and the learner's
progress is still there when they come back the next day.

**Why this priority**: Recognizing sets and winning hands is the core literacy of Mahjong.
Combined with Story 1 it is the minimum viable course, and it brings in the lesson structure, the
knowledge-check gate and saved progress that every later module uses.

**Independent Test**: The tester builds one valid example of each set type from a mixed tray, gets
the correct verdict on 10 hands (complete or incomplete), names the winning tiles for 5 one-tile-away
hands, closes the browser, reopens it, and finds their progress intact.

**Acceptance Scenarios**:

1. **Given** the set-building exercise, **When** the learner groups 4-5-6 of Bamboo, **Then** the
   group is confirmed as a Chow, with a reminder of why: three consecutive ranks, same numbered suit.
2. **Given** the set-building exercise, **When** the learner groups 8-9-1 of Dots, or three
   consecutive Winds, **Then** the group is rejected with the specific reason: ranks do not wrap
   around; honor tiles cannot form Chows.
3. **Given** a 14-tile hand that forms four sets and a pair, **When** the learner says it is
   complete, **Then** the answer is confirmed and the hand is shown split into its sets and pair.
4. **Given** a 13-tile hand that is one tile from winning, **When** the learner picks the tiles that
   would complete it, **Then** every correct waiting tile is accepted, any it missed are revealed,
   and the explanation identifies the wait as single or multiple.
5. **Given** the learner fails a knowledge check, **When** they finish it, **Then** they see which
   questions they got wrong with explanations, and can review the lesson and retry immediately as
   many times as they like.
6. **Given** the learner has completed lessons, **When** they close and later reopen the browser on
   the same device, **Then** their completed lessons, scores and current position are restored.
7. **Given** the learner is part-way through an exercise, **When** they ask for a hint, **Then** a
   hint appears without resetting the exercise.

---

### User Story 3 - Learn how a game is set up and played turn by turn (Priority: P2)

The learner works through Module 4 (shuffling, building the wall, choosing the dealer, seating and
winds, dealing, the starting hand, setting aside bonus tiles and drawing replacements, the dealer's
first turn) and Module 5 (draw, evaluate, discard, claims, when a Chow, Pung or Kong may be claimed
or declared, claim priority, and what happens when the wall runs out). Animated demonstrations can
be paused, stepped through one action at a time, and replayed. The learner then runs a table setup
step by step themselves and makes the correct decision at each point of a scripted sequence of
turns.

**Why this priority**: The learner needs the flow of play before the practice table makes sense,
but the content is only useful after Stories 1–2.

**Independent Test**: The tester carries out a full setup simulation, then gets at least 8 of 10
scripted turn decisions right, for example "can you claim this discard for a Chow?"

**Acceptance Scenarios**:

1. **Given** the setup demonstration, **When** the learner steps through it, **Then** each step
   (shuffle, wall, dealer, seats, deal, bonus-tile replacement) is shown separately with a
   plain-language caption and can be replayed.
2. **Given** a scripted scenario where a discard comes from the player across the table, **When**
   the learner tries to claim it for a Chow, **Then** the claim is refused, with the explanation
   that a Chow can only be claimed from the player immediately before you in turn order.
3. **Given** a scenario where two players want the same discard, one for a Pung and one for a Chow,
   **When** the learner chooses who gets it, **Then** the Pung claim must win, and the explanation
   gives the priority order, with a winning claim above everything.
4. **Given** the setup simulation, **When** the learner deals, **Then** the dealer gets 14 tiles and
   each other player 13, and any Flower or Season dealt is set aside and replaced.

---

### User Story 4 - Practice a full hand at a coached table (Priority: P2)

The learner opens Practice and plays a hand against three computer opponents at a virtual table.
Their hand is at the bottom and the opponents sit around them. They can see how many tiles are left
in the wall, every player's discards and exposed sets, and whose turn it is. A coach panel explains
important moments as they happen. For example: "You have three consecutive Bamboo tiles. Keeping
them together may help you form a Chow." Or: "Your opponent discarded a tile that matches two tiles
in your hand. You may claim it to form a Pung." The learner can ask for a hint, find out why any
move is allowed or not, undo their own last action, restart the round, and play on until someone
wins or the wall runs out.

**Why this priority**: The brief calls practice one of the most important features, and it is where
the learner moves from guided exercises to independent play. It depends on the rules taught and
tested in Stories 1–3.

**Independent Test**: The tester plays a hand from deal to finish using only the on-screen guidance.
Every illegal action they try is blocked with an explanation, and the hand ends with a correctly
declared win or a correctly handled exhausted wall.

**Acceptance Scenarios**:

1. **Given** it is the learner's turn after a draw, **When** they select a tile and confirm the
   discard, **Then** the tile moves to their discards and play passes to the next player.
2. **Given** an opponent discards a tile the learner could claim, **When** the discard happens,
   **Then** play pauses, the learner sees each claim they could make (Chow, Pung, Kong, win, or
   pass) and why it is possible, and nothing goes on until they decide.
3. **Given** the learner tries an action that is not allowed, for example discarding during an
   opponent's turn or claiming a Chow from the wrong player, **When** they try it, **Then** the
   action is blocked and the coach explains which rule prevents it.
4. **Given** the learner asks for a hint, **When** it appears, **Then** it recommends an action and
   gives the reason in terms of the learner's current hand.
5. **Given** the learner just discarded and no other player has acted on it yet, **When** they
   choose undo, **Then** the discard is reversed. Once another player has acted, undo is no longer
   offered for that action, and the app says why.
6. **Given** the learner's hand becomes complete, **When** a winning tile is drawn or discarded,
   **Then** the app offers to declare the win. Declaring it shows the hand split into sets and a pair.
7. **Given** the wall runs out before anyone wins, **When** the last tile is used, **Then** the hand
   ends as a draw and the outcome is explained.
8. **Given** any hand at the practice table, **When** the learner plays it, **Then** their curriculum
   progress and scores do not change.
9. **Given** the learner starts a full game in Play a Game, **When** each hand ends, **Then** the
   running totals, the next dealer and the round wind are shown. The game ends after the North
   round (or after the East round, for a short game) with final standings.
10. **Given** a full game in progress, **When** the learner closes the browser and returns later,
    **Then** they can resume from the start of the hand that was in progress, with running totals
    intact.

---

### User Story 5 - Understand how a winning hand is scored (Priority: P3)

The learner works through Module 8, which covers the winning bonus, points for sets, bonus tiles,
doubling patterns, special (limit) hands, dealer considerations and how payments are settled. They
follow sample hands through the calculation one step at a time, then work out scores for simple
hands themselves. When a practice hand or full game ends, they see the same step-by-step breakdown
for the actual winning hand.

**Why this priority**: Scoring is needed to play a real game, but beginners can learn and practice
hands without it.

**Independent Test**: The tester follows three worked examples, then scores two simple hands
correctly. The app's results for every worked example in the rules reference match exactly.

**Acceptance Scenarios**:

1. **Given** a sample winning hand, **When** the learner steps through its score, **Then** each line
   names the scoring element, its value, and the rule it comes from, and the lines add up to the
   final total.
2. **Given** a hand containing bonus tiles, **When** it is scored, **Then** the bonus tiles'
   contribution, including any extra value for the player's own seat flower or season, appears as
   separate lines.
3. **Given** a practice hand ends in a win, **When** the result screen appears, **Then** it shows
   the scoring breakdown and what each player pays or receives.

---

### User Story 6 - Learn beginner strategy with reasons (Priority: P3)

The learner works through Module 7: spotting useful partial sets, deciding what to keep and what to
discard, why not to expose sets unnecessarily, reading discards, noticing opponents' exposed sets,
and seeing chances to complete a hand. In each exercise they choose a discard or a keep, and the
app explains why the recommended choice is better, in plain language and for that specific hand.

**Why this priority**: Strategy turns someone who knows the rules into a confident player. It also
improves the practice-table hints, but it is not needed to complete a legal game.

**Independent Test**: The tester completes the strategy exercises. For each recommended move, the
explanation refers to the specific tiles in the hand being shown.

**Acceptance Scenarios**:

1. **Given** a discard exercise, **When** the learner picks a tile the app considers less useful
   than another, **Then** feedback explains the difference, for example: "an isolated 9 of Bamboo
   can only join a Chow as 7-8-9, while your 5 of Dots fits three different Chows". The learner
   then gets to try again.
2. **Given** the strategy module, **When** it is shown, **Then** no exercise asks for more than one
   decision at a time, and no advanced technique is presented without an introduction.

---

### User Story 7 - Track progress and review mistakes (Priority: P3)

The learner opens the Progress screen to see which modules and lessons are done, their
knowledge-check scores, where to continue, and which questions they got wrong, so they can review
them. The dashboard shows the next suggested step at all times.

**Why this priority**: Progress is saved from Story 2 onward. This story adds the overview and
review tools that support learning at your own pace.

**Independent Test**: After finishing several lessons, including one failed attempt, the tester
finds each lesson's status and best score on the Progress screen and can redo every question they
got wrong.

**Acceptance Scenarios**:

1. **Given** the learner has completed some lessons, **When** they open Progress, **Then** each
   module shows its completion state, each lesson its status (locked, available, in progress,
   completed) and best score, and states are shown with text or icons, not color alone.
2. **Given** the learner has wrong answers on record, **When** they choose "review mistakes",
   **Then** those questions are presented again with explanations.
3. **Given** the learner wants to start over, **When** they choose to reset their progress and
   confirm, **Then** all saved learning progress is cleared.

---

### Edge Cases

- **Saved progress unavailable**: in a private window, with storage disabled or when storage is
  full, the app still works for the current visit and tells the learner that progress will not be
  saved.
- **Corrupted or out-of-date saved data**: if stored progress is unreadable, or refers to lessons
  that no longer exist after an update, the app keeps whatever it can recover and tells the learner.
  It never crashes or loses unaffected progress without saying so.
- **Leaving mid-lesson or mid-hand**: if the learner closes the tab during an exercise, they come
  back to the start of that exercise with earlier completions intact. An unfinished practice hand
  can be resumed or abandoned.
- **Multiple decompositions**: a complete hand can split into sets in more than one way (for example
  111-222-333 as three Pungs or as three Chows). Hand validation accepts any valid split, and scoring
  uses the split defined by the rules reference, normally the highest-scoring one.
- **Simultaneous claims**: claim priority is applied consistently (win > Pung or Kong > Chow). When
  two players claim the same discard to win, the rules reference's documented tie-break is used.
- **Robbing the Kong**: if a player adds a fourth tile to an exposed Pung and that tile completes
  another player's hand, the rules reference determines what happens and the coach explains it.
- **Bonus-tile chains**: the replacement for a Flower or Season is itself a bonus tile, during the
  deal or during play. Replacement repeats until a non-bonus tile is drawn.
- **Kong near the end of the wall**: a Kong declared when the replacement supply or the wall is
  nearly empty follows the rules reference. The wall indicator never shows a negative count.
- **Tile counts with Kongs**: a hand containing Kongs has more than 14 tiles. Hand validation and
  every display handle this correctly.
- **Claim prompts never time out in practice**: the learner can take as long as they like on any
  decision.
- **Small screens**: on narrow phone screens, a 14-tile hand plus exposed sets stays readable and
  selectable without horizontal scrolling of the hand.
- **No pointer**: every drag-and-drop exercise can be completed with keyboard alone, or by tapping
  and selecting.

## Requirements *(mandatory)*

### Functional Requirements

**Rule variant and rules authority**

- **FR-001**: The system MUST implement Chinese Classical Mahjong for four players using the
  standard 144-tile set. It MUST NOT use rules from Hong Kong, Japanese Riichi, American or other
  variants.
- **FR-002**: Every rule, including setup, dealing, bonus-tile replacement, turn order, claims and
  priority, Kongs, winning conditions, exhausted wall, scoring and settlement, MUST be recorded in
  one written Rules Reference. Every ambiguity MUST be settled there as an explicit product decision.
- **FR-003**: Scoring MUST follow full traditional Chinese Classical scoring as described in
  A. D. Millington, *The Complete Book of Mah-Jongg*. This covers: base points for each set, with
  more for concealed sets, terminal or honor sets, and Kongs; points for going out (winning);
  points for bonus tiles; doubles for scoring patterns, including the player's own Flower or
  Season; limit hands paid at a fixed limit cap; the dealer paying and receiving double; and full
  settlement, in which the winner is paid by everyone and the losers also settle the differences
  between their own scores. Where that source allows a choice or leaves something open, the Rules
  Reference MUST record the option chosen.
- **FR-004**: All legality checks, hand evaluation and scoring MUST come from one authoritative
  rules component. Lessons, exercises, hints, computer opponents and the practice table MUST all use
  it, so that instruction and play can never disagree.
- **FR-005**: The rules definition MUST be structured so that another variant could be added later
  as a separate, selectable rule set without changing the curriculum framework or the table.
- **FR-006**: The app MUST explain how Chinese Classical Mahjong differs from Hong Kong, Japanese
  Riichi and American Mahjong, in a short, clearly labeled aside rather than mixed into the main
  lessons.

**Tiles**

- **FR-007**: The system MUST represent all 144 tiles: Characters, Bamboos and Dots in ranks 1–9
  with four copies each; East, South, West and North Winds with four copies each; Red, Green and
  White Dragons with four copies each; four Flowers; and four Seasons.
- **FR-008**: Every tile MUST have a single authoritative definition: category, suit or kind, rank
  or identity, English name, Chinese name, and a short description of its purpose.
- **FR-009**: Tiles MUST be clearly recognizable illustrations, readable on small screens, and each
  MUST have a text equivalent for assistive technology.
- **FR-010**: Learners MUST be able to select, move, sort, group and arrange tiles wherever an
  exercise or the table calls for it, using pointer, touch or keyboard.
- **FR-011**: The system MUST be able to sort any group of tiles into a consistent standard order:
  by suit, then rank, then Winds, then Dragons, with bonus tiles kept apart.

**Curriculum and lessons**

- **FR-012**: The curriculum MUST contain eight modules in this order: (1) Introduction to Mahjong,
  (2) Understanding the Tiles, (3) Structure of a Hand, (4) Setting Up the Game, (5) Understanding
  Gameplay, (6) Building a Winning Hand, (7) Beginner Strategy, (8) Scoring and Winning. Together
  they MUST cover every topic listed for each module in the brief.
- **FR-013**: Every lesson MUST have, in order: learning objectives, a short explanation, a visual
  demonstration, an interactive exercise, a knowledge check, and a completion step.
- **FR-014**: Every Mahjong term MUST be defined at its first appearance in the curriculum, and its
  definition MUST be reachable from any later appearance, for example from a glossary entry.
- **FR-015**: Lesson explanations MUST be in plain, conversational English. No single explanation
  step may exceed about 120 words before a visual or interaction follows.
- **FR-016**: Demonstrations of setup and gameplay MUST be animated, or shown step by step, and the
  learner MUST be able to pause, step forward and back, and replay them.
- **FR-017**: Every exercise and knowledge-check answer MUST get immediate feedback that says
  whether it is right and why. Incorrect answers MUST get encouraging, constructive explanations.
- **FR-018**: Hints MUST be available during every exercise without resetting it.
- **FR-019**: Lessons MUST unlock in curriculum order. Passing a lesson's knowledge check (80% or
  higher) completes the lesson and unlocks the next one. Attempts MUST be unlimited.
- **FR-020**: A learner who already knows the material MUST be able to unlock a module by passing
  that module's combined knowledge check ("test out"), with the same 80% threshold.
- **FR-021**: Completed lessons MUST always be revisitable, and revisiting them MUST NOT reduce
  recorded progress.

**Hand structure and evaluation**

- **FR-022**: The system MUST recognize Pairs, Chows (three consecutive ranks of one numbered suit,
  no wrap-around), Pungs and Kongs. Honor and bonus tiles MUST NOT form Chows, and bonus tiles MUST
  NOT form any set.
- **FR-023**: The system MUST decide whether a hand is complete (four sets plus one pair, plus any
  special hands defined in the Rules Reference) and MUST show the breakdown for a complete hand.
- **FR-024**: For a hand one tile from completion, the system MUST identify every tile that would
  complete it and label the wait as single or multiple.
- **FR-025**: The system MUST track whether each set is concealed or exposed, and whether a win came
  by self-draw or by claiming a discard.

**Game setup and play**

- **FR-026**: The system MUST simulate setup per the Rules Reference: shuffling, building the wall,
  choosing the dealer, assigning seat winds, dealing (14 tiles to the dealer, 13 to everyone else),
  and setting aside and replacing bonus tiles.
- **FR-027**: The system MUST run turns in order: draw, optionally declare (a Kong, a bonus tile or
  a win), discard. After each discard it MUST offer claims to eligible players.
- **FR-028**: A Chow MUST only be claimable from the immediately preceding player. Pungs and Kongs
  MUST be claimable from any player. Claim priority MUST be: win, then Pung or Kong, then Chow.
- **FR-029**: Declaring a Kong (concealed, from a claimed discard, or by adding to an exposed Pung)
  MUST give the player a replacement tile as defined in the Rules Reference.
- **FR-030**: When no tiles remain to draw and nobody has won, the hand MUST end as a draw, per the
  Rules Reference.
- **FR-031**: The system MUST refuse every illegal action and tell the learner which rule applies.

**Practice table and full games**

- **FR-032**: The Practice area MUST let the learner play complete hands against three computer
  opponents. The table MUST show the learner's hand at the bottom, the opponents' concealed hands
  face-down with tile counts, all discards, all exposed sets, the remaining wall count, each seat's
  wind, the dealer, and whose turn it is.
- **FR-033**: Computer opponents MUST only make legal moves. They MUST make simple, reasonable
  decisions, for example claiming obvious Pungs and declaring wins, but need no advanced strategy.
  Their moves MUST be paced so the learner can follow them, and the learner MUST be able to change
  the pace.
- **FR-034**: In Practice, the coach MUST point out important moments as they happen: possible
  claims, a nearly complete hand, waits, and an available win. It MUST explain the reasoning in
  terms of the learner's actual tiles.
- **FR-035**: In Practice, the learner MUST be able to request a hint, ask why a move is or is not
  allowed, undo their own most recent action until another player has acted, and restart the hand.
- **FR-036**: Claim decisions MUST wait for the learner's choice, with no time limit.
- **FR-037**: The "Play a Game" area MUST let the learner play a full four-wind game: East, South,
  West and North rounds, with the deal passing between seats as the Rules Reference defines (for
  example, whether the dealer keeps the deal after winning or after a draw), the round wind
  advancing, and a running score for each player shown between hands. A full game is at least 16
  hands. The learner MUST also be able to choose a shorter "East round only" game. In Play a Game,
  coaching is off by default and can be turned on, and undo is not available.
- **FR-037a**: Between hands, the system MUST show the hand result, each player's updated running
  total, and the next dealer and round wind. At the end of the game it MUST show final standings.
- **FR-038**: When a hand ends, the system MUST show the outcome: the winner, how they won, the
  scoring breakdown and the settlement. For a draw, it MUST show why the hand ended.
- **FR-039**: Practice and Play MUST be available at any time. If the learner has not completed the
  relevant lessons, a gentle suggestion to do so MAY be shown. Activity in either area MUST NOT
  change curriculum progress.
- **FR-040**: An unfinished practice hand or game MUST be resumable after a page reload or the
  learner's return.

**Scoring**

- **FR-041**: The system MUST score winning hands according to the Rules Reference and produce a
  breakdown of every scoring element, its value, and the total.
- **FR-042**: Module 8 MUST walk through at least three sample hands step by step, including one
  with bonus tiles and one involving the dealer, and MUST include exercises where the learner works
  out a score.

**Progress and assessment**

- **FR-043**: The system MUST record, for each lesson, its status (locked, available, in progress,
  completed), the best knowledge-check score, the number of attempts, and the questions answered
  incorrectly.
- **FR-044**: Progress MUST be saved automatically on the learner's device and restored on later
  visits from the same browser, with no account or sign-in.
- **FR-045**: A Progress screen MUST show completion per module and per lesson and the scores, and
  MUST let the learner review the questions they got wrong.
- **FR-046**: The learner MUST be able to reset all progress after confirming.
- **FR-047**: The system MUST NOT collect or send any personal information. Core learning and play
  MUST work without contacting any external service after the app has loaded.

**Navigation, layout and experience**

- **FR-048**: Primary navigation MUST offer Home (the learning dashboard), Learn Mahjong, Practice,
  Play a Game, and Progress, and MUST stay the same on every screen.
- **FR-049**: The dashboard MUST show overall progress and a single clear "continue where you left
  off" action that leads to the next step.
- **FR-050**: On wide screens, the learning screen MUST show curriculum navigation and lesson
  progress on the left, the lesson and its interactive tiles in the center, and explanations, tips
  and hints on the right. On narrower screens, the side panels MUST collapse into panels the
  learner can open, without losing any function.
- **FR-051**: The learner MUST always be able to see where they are in the curriculum: the module,
  the lesson, and the step within the lesson.
- **FR-052**: The visual design MUST follow the constitution's palette (warm ivory, jade green,
  muted red, restrained gold) with a clean, modern, uncluttered layout.
- **FR-053**: The app MUST be fully usable on current desktop, tablet and mobile browsers, in
  portrait and landscape, at screen widths from 320 pixels upward.
- **FR-054**: Every interaction MUST be operable by keyboard, MUST have visible focus, and MUST NOT
  rely on color alone. Text and interface elements MUST meet WCAG 2.1 AA contrast. Animations MUST
  respect the learner's reduced-motion preference.
- **FR-055**: Placeholder or unfinished content MUST NOT be presented as finished. Any module that
  is not yet available MUST be clearly labeled "coming soon".

### Key Entities *(include if feature involves data)*

- **Tile Definition**: One of the 42 distinct tile faces (27 suit faces, 4 Winds, 3 Dragons,
  4 Flowers, 4 Seasons). It holds the category, suit or kind, rank or identity, English and Chinese
  names, and a description. It is the single source of truth for every tile shown anywhere.
- **Tile**: One physical tile in the 144-tile set: a definition plus a copy identity.
- **Rule Set**: The documented rules of one variant: setup, claims, priority, Kongs, winning
  structures, special hands, exhausted wall, scoring and settlement. Chinese Classical is the only
  one at launch.
- **Set (meld)**: A Pair, Chow, Pung or Kong. It records whether it is concealed or exposed and, if
  claimed, which player it was claimed from.
- **Hand**: A player's concealed tiles, exposed sets and set-aside bonus tiles.
- **Wall**: The ordered tiles still to be drawn, including the replacement-tile section.
- **Player / Seat**: The learner or a computer opponent, with a seat wind, a dealer flag, a hand,
  discards and a running score.
- **Hand Record**: The state of one hand in progress or finished: the wall, players, turn,
  pending claims, history of actions (for undo and explanations), and the outcome.
- **Game**: A sequence of hands (a full four-wind game or the East round only). It tracks the
  round wind, the current dealer, how the deal has passed, each player's running total, and the
  final standings.
- **Score Breakdown**: The itemized scoring elements, values, multipliers, totals and settlement
  for a winning hand.
- **Curriculum → Module → Lesson**: The ordered teaching structure. A lesson holds objectives,
  explanation, demonstration, exercise, knowledge check, and the glossary terms it introduces.
- **Exercise / Knowledge-Check Question**: An interactive task with its expected answers, hints and
  feedback explanations.
- **Learner Progress**: Per-lesson status, best score, attempts and wrong answers, plus the current
  position and any saved practice game. It is stored only on the learner's device.
- **Glossary Term**: A Mahjong term, its plain-English definition, and the lesson that introduces
  it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In moderated usability sessions, at least 9 of 10 first-time visitors can say what
  the app is for and start the first lesson within 30 seconds of arriving, without help.
- **SC-002**: At least 80% of test participants with no prior Mahjong experience complete the full
  eight-module curriculum without outside help.
- **SC-003**: Every one of the 144 tiles and 42 distinct faces matches the Rules Reference exactly
  in identity, names and count, with zero discrepancies.
- **SC-004**: After Module 2, test participants correctly name the category of at least 90% of
  randomly presented tiles.
- **SC-005**: After Module 3, test participants build a valid Pair, Chow, Pung and Kong on their
  first or second attempt.
- **SC-006**: After Module 6, test participants correctly judge at least 8 of 10 hands as complete
  or incomplete.
- **SC-007**: At least 80% of participants who finish the curriculum go on to finish a full
  practice hand against computer opponents, with a win or a draw, using only in-app guidance.
- **SC-007a**: In automated simulations of at least 100 full four-wind games, the deal passes
  between seats, the round wind advances, and the running totals add up to the sum of each hand's
  settlements, with no errors.
- **SC-008**: In at least 1,000 automatically simulated hands, no illegal action is ever accepted
  and every hand ends in a valid win or an exhausted-wall draw.
- **SC-009**: The scoring results match 100% of the worked examples in the Rules Reference, with at
  least 30 examples covering every scoring element and special hand.
- **SC-010**: Saved progress survives closing and reopening the browser 100% of the time when
  device storage is available.
- **SC-011**: Every lesson, exercise and the practice table can be completed on a 320-pixel-wide
  phone screen and with keyboard alone.
- **SC-012**: Selecting or moving a tile gives visible feedback within 0.1 seconds, and a computer
  opponent's turn (drawing and discarding a tile) at the default "normal" pace finishes within
  2 seconds. Pauses while the learner decides on a claim are not counted.
- **SC-013**: An accessibility review of every screen finds no WCAG 2.1 AA failures.
- **SC-014**: In post-curriculum surveys, at least 80% of participants say they would feel ready to
  sit down at a real Chinese Classical Mahjong table.

## Assumptions

- **Single feature, built in phases**: The whole product is specified here as one feature. The
  user stories are ordered to match the brief's delivery phases (Foundation → Core Curriculum →
  Gameplay → Advanced Learning → Polish) and will be built in that order as separately testable
  increments.
- **Rules Reference first**: A written Chinese Classical Rules Reference, including worked scoring
  examples, will be written and approved before the rules logic is built. It is a project
  deliverable that settles every ambiguity covered by FR-002.
- **Scoring source**: The Rules Reference draws on Millington's *The Complete Book of Mah-Jongg*
  for scoring and settlement (chosen in Clarifications). The Rules Reference records the exact
  limit cap, the list of limit hands, and any option the source leaves open, each as a documented
  product decision.
- **Mastery threshold**: The pass mark for knowledge checks is 80%, with unlimited retries. This is
  a common mastery-learning default.
- **Practice is ungated**: Practice and Play are open at all times, to support experimenting
  (constitution IV.6). The curriculum itself is gated.
- **Language**: The interface and instruction are in English. Chinese tile names and characters
  appear as labels; full localization is out of scope.
- **Tile artwork**: Tile illustrations are original artwork that follows traditional tile
  conventions. They are not copied from any commercial tile set or app.
- **Single learner per browser**: Progress belongs to the browser profile. Syncing across devices
  is out of scope.
- **Offline use**: After the first load, lessons and practice keep working without a connection
  where the browser supports it (constitution VII). This is not a launch blocker.
- **Audio**: Sound effects and narration are optional and not required at launch.
- **Out of scope for this release**: online multiplayer, accounts, leaderboards, social features,
  advanced AI opponents, other Mahjong variants (the architecture is ready for them), native mobile
  apps, and any form of wagering.
