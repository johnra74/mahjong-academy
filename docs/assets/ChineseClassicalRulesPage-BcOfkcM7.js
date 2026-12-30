import{t}from"./RulesPage-OLYMMrQh.js";import{m as e}from"./index-ChVef506.js";var n=`# Chinese Classical Mahjong: Rules Reference

**Version**: 1.0.3 | **Status**: Approved by the product owner: setup, turns and claims (2026-12-28); scoring, settlement and rotation (2026-12-28) | **Source**: A. D. Millington, _The Complete Book of
Mah-Jongg_ (scoring and settlement chosen in the spec's Clarifications, 2026-12-28)

**Changes in v1.0.3** (2026-12-30, feature 002 T074, approved by the product owner; no rule
changed): "About this variant" now says that Mahjong Academy also offers Hong Kong Old Style as a
separate rule set, with links to its Rules Reference and the list of differences, and that the
Riichi and American rules are not used.

**Changes in v1.0.2** (2026-12-29, from the content review T187; no rule changed): removed the
introduction's note about sections pending a decision, since none remain; added the note on turning
a claimed tile sideways (The claim window).

This document is the authoritative statement of the rules Mahjong Academy teaches and plays
(spec FR-002, constitution Article III). Every rule has a stable id in a \`{#RULE-ID}\` heading
anchor. The rules engine (\`src/engine/rules/ruleIds.ts\`), the coach and the lessons refer to these
ids, and a test fails if any id used in code has no section here.

Where sources disagree, the choice made for this project is written as a **Decision:** line.

## About this variant

Mahjong Academy teaches **Chinese Classical Mahjong**: the traditional four-player game with
144 tiles, including Flowers and Seasons, scored with points and doubles. Other popular variants
share the same tiles and the basic idea of building sets, but differ in important ways:

- **Hong Kong Mahjong** uses a simpler "faan" scoring system and a minimum score to win.
  Mahjong Academy also offers it, as a separate rule set with its own
  [Hong Kong Rules Reference](/rules/hong-kong) and a [list of the differences](/rules/compare).
  Its rules are not part of this document.
- **Japanese Riichi Mahjong** has no Flowers or Seasons, adds the "riichi" declaration and
  dora bonus tiles, and has many extra rules about discards.
- **American Mahjong** (National Mah Jongg League) uses Joker tiles, passes tiles between
  players before play, and requires hands that match a card of patterns published every year.

None of the Riichi or American rules are used in Mahjong Academy.

## Tiles {#CC-TILES-SET}

The set has 144 tiles:

- **Suit tiles (108)**: three suits, Characters (萬), Bamboo (索) and Dots (筒), each with ranks
  1 to 9 and four copies of each tile. Ranks 1 and 9 are _terminals_; ranks 2 to 8 are _simples_.
- **Honor tiles (28)**: four Winds (East 東, South 南, West 西, North 北) and three Dragons
  (Red 紅中, Green 發財, White 白板), four copies of each.
- **Bonus tiles (8)**: four Flowers (Plum 梅, Orchid 蘭, Chrysanthemum 菊, Bamboo 竹) and four
  Seasons (Spring 春, Summer 夏, Autumn 秋, Winter 冬), one of each. Number 1 belongs to East,
  2 to South, 3 to West and 4 to North.

## Sets (melds)

A _set_ is a group of tiles that counts towards a winning hand.

### Set sizes {#CC-MELD-SIZE}

A pair has exactly 2 tiles; a Chow and a Pung have exactly 3; a Kong has exactly 4. A group of any
other size is not a set.

### Pair {#CC-MELD-PAIR}

Two identical tiles. A pair is not a set on its own, but every standard winning hand has exactly
one.

### Pung {#CC-MELD-PUNG}

Three identical tiles, from any suit or honor.

### Kong {#CC-MELD-KONG}

Four identical tiles. A Kong counts as one set; because it uses an extra tile, the player draws a
replacement tile (see Kongs in play).

### Chow {#CC-MELD-CHOW}

Three tiles of the **same suit** with consecutive ranks, for example 4-5-6 of Bamboo.

### Chows do not wrap around {#CC-MELD-CHOW-NO-WRAP}

Ranks do not continue past 9: 8-9-1 and 9-1-2 are not Chows.

### Chows use suit tiles only {#CC-MELD-CHOW-SUITS-ONLY}

Winds and Dragons have no ranks, so they can never form a Chow.

### Bonus tiles never form sets {#CC-MELD-NO-BONUS}

Flowers and Seasons are set aside when drawn and are never part of a set or pair.

### Identical tiles {#CC-MELD-SAME-KIND}

Pairs, Pungs and Kongs must be made of identical tiles: the same suit and rank, or the same Wind
or Dragon.

## Hand structure

### Four sets and a pair {#CC-HAND-FOUR-SETS-PAIR}

A standard winning hand is **four sets plus one pair**: 14 tiles, plus one extra tile for each
Kong. Sets may be concealed (built from your own draws) or exposed (made by claiming a discard).
Special limit hands are listed under Scoring.

### Waiting for a tile {#CC-HAND-WAITS}

A hand that needs one more tile to be complete is _ready_, and the tiles that would complete it
are its _waits_. A wait is **single** if only one kind of tile completes the hand, and
**multiple** if more than one kind does. A tile kind whose four copies are all visible to you
cannot complete your hand, so it is not counted as a wait.

## Setup

### Building the wall {#CC-SETUP-WALL}

The 144 tiles are shuffled face down. Each player builds a wall 18 tiles long and 2 tiles high
in front of them (36 tiles each), and the four walls are pushed together into a square.

East throws two dice. Counting the seats counter-clockwise from East as 1 (East, South, West,
North, East, ...), the total picks whose wall is broken. That player counts the same total of
stacks from the right-hand end of their wall and breaks the wall there. Tiles are drawn clockwise
from the break (the _live wall_). The section counter-clockwise of the break is the _dead wall_,
which holds the loose tiles used as replacements.

**Decision:** one throw of two dice decides the break. Millington describes a second throw by the
chosen player in some customs; it changes nothing about play, so it is not taught.

**Decision:** the dead wall is **14 tiles (7 stacks)** and is **topped up**: each time a loose
tile is drawn from it, the last tile of the live wall moves to the dead wall, so it always holds
14 tiles while the live wall has tiles left. Play therefore always ends with 14 tiles unused.

### Choosing the dealer {#CC-SETUP-DEALER}

The dealer is **East**. For the first hand, each player throws two dice and the highest total
becomes East (players with equal highest totals throw again). The other seat winds follow
counter-clockwise: South on East's right, then West opposite, then North on East's left.

**Decision:** the first East is chosen by dice, as above. In the app the dice are simulated from
the game's seed, so a replayed game is identical.

### Dealing {#CC-SETUP-DEAL}

Starting with East and going counter-clockwise, each player takes 4 tiles at a time from the live
wall, three times (12 tiles each). Then each takes 1 more tile, and East takes 1 extra. **East
starts with 14 tiles and everyone else with 13.** East begins play by discarding, without
drawing.

### Replacing bonus tiles {#CC-SETUP-BONUS-REPLACE}

Flowers and Seasons are never kept in the hand. After the deal, starting with East and going
counter-clockwise, each player sets every bonus tile face up beside their hand and draws the same
number of loose tiles from the dead wall; this repeats until nobody holds a bonus tile. During
play, a bonus tile drawn at any time is set aside at once and replaced with a loose tile before
the player does anything else.

## Turns

### Turn order {#CC-TURN-ORDER}

Play goes **counter-clockwise**: East, South, West, North, then East again. A claim (see Claims)
can move the turn to another player; play then continues counter-clockwise from the claimer.

### Drawing {#CC-TURN-DRAW}

A turn starts by drawing one tile from the live wall, unless the player has just claimed a
discard, in which case they take the claimed tile instead and do not draw. After drawing, a player
may declare a win (self-draw) or a Kong before discarding.

### Discarding {#CC-TURN-DISCARD}

A turn ends by discarding one tile face up in front of the player, leaving 13 tiles (plus one for
each Kong) counting the hand and exposed sets. Bonus tiles never count. A player may discard any
tile from their concealed hand, including the one just drawn, but not a tile from an exposed set.

### Acting out of turn {#CC-TURN-NOT-YOUR-TURN}

Only the player whose turn it is may draw, discard or declare a concealed or added Kong. The only
thing another player may do is claim the latest discard.

## Claims

### The claim window {#CC-CLAIM-WINDOW}

Only the **latest** discard can be claimed, and only until the next player has drawn. A claimed
tile is used straight away: the claimer exposes the set it completes (or shows a winning hand) and
then discards, unless they have won.

**Decision:** in the app, every player decides about a discard before the next draw, and claims
are then settled together by priority (see Claim priority). Being quickest does not matter.

**Note (custom, not a rule):** when a set is exposed by a claim, the claimed tile is commonly
turned sideways to show who discarded it. The lessons and the practice table show it this way; it
changes nothing about play or scoring.

### Chow only from the player on your left {#CC-CLAIM-CHOW-FROM-LEFT}

A discard can be claimed for a Chow only by the next player in turn, the player immediately after
the discarder. The only exception is a claim that wins the hand.

### Pung from anyone {#CC-CLAIM-PUNG-ANY}

Any player holding two tiles identical to the discard may claim it for a Pung.

### Kong from anyone {#CC-CLAIM-KONG-ANY}

Any player holding three tiles identical to the discard may claim it for a Kong. Like every Kong,
it earns a replacement tile (see Kongs).

### Claim priority {#CC-CLAIM-PRIORITY}

When more than one player wants the same discard, a claim to **win** beats a Pung or Kong, and a
Pung or Kong beats a Chow. A player whose claim loses keeps their tiles and play goes on from the
successful claimer.

### Two players claiming a win {#CC-CLAIM-MULTIPLE-WIN}

**Decision:** if two or three players claim the same discard to win, only one wins: the one
**next in turn order** after the discarder. There is no double win.

## Kongs

### Concealed Kong {#CC-KONG-CONCEALED}

A player who holds all four copies of a tile may declare a concealed Kong on their own turn, after
drawing. It is laid on the table with the two end tiles face down and counts as concealed.

### Added Kong {#CC-KONG-ADDED}

A player with an exposed Pung who draws the fourth tile may add it to the Pung on their own turn,
making an exposed Kong. A discard cannot be claimed to add to an exposed Pung.

### Replacement tile {#CC-KONG-REPLACEMENT}

After declaring any Kong, the player draws a loose tile from the dead wall, then may declare a
win, another Kong, or discard.

**Decision:** a Kong can be declared only while the live wall still has at least one tile, so that
the dead wall can be topped up. Once the live wall is empty, four identical tiles can still be used
as a Pung plus one tile.

### Robbing the Kong {#CC-KONG-ROBBING}

**Decision:** robbing the Kong is **allowed**, but only on an **added Kong**. When a player adds a
tile to their exposed Pung, any player who needs that exact tile to win may claim it and win, as
if it were a discard. The Kong is not made, and the robbed player draws no replacement. Concealed
Kongs and Kongs claimed from a discard cannot be robbed. Its scoring is settled in the Scoring
section.

## End of the hand

### The wall runs out {#CC-WALL-EXHAUSTED}

If the live wall is used up and nobody wins with the last tile or by claiming the last discard,
the hand is a **draw**: nobody scores and no payments are made.

**Decision:** after a drawn hand, **East keeps the deal** and the same seats play again. A drawn hand does not count towards moving the game on (CC-ROTATION).

## Scoring, settlement and rotation

The product owner chose these scoring decisions and **approved this section as written on
2026-12-28**: the double-wind pair, the winner's extras, the doubles, the limit hands, the limit,
the starting score and the other Decisions below.

**⚠ Source check**: these values follow Millington's classical rules as summarised in research
R6. They have **not yet been checked page by page against the book**. The product owner approved
them as written; any difference found later must be recorded here as a Decision, with the worked
examples and the scoring code updated to match.

### How a hand is scored {#CC-SCORE-CALCULATION}

1. Add up the **points**: points for going out (winner only), then for each set, valuable pair and
   bonus tile.
2. Count the **doubles**. Each double multiplies the points by 2, so 3 doubles multiply them by 8.
3. Cap the result at the **limit** (1,000).

**Decision:** scores are **not rounded**. 22 points with one double score exactly 44.

### Going out (Mah Jong) {#CC-SCORE-MAHJONG}

The winner scores **20 points** for going out.

### Self-draw {#CC-SCORE-SELF-DRAW}

**Decision:** the winner scores **2 more points** if they drew the winning tile themselves: from
the wall, or as a loose tile after a Kong.

### Winning on the only possible tile {#CC-SCORE-SINGLE-WAIT}

**Decision:** the winner scores **2 more points** if exactly one kind of tile could have completed
the hand (a single wait, for example waiting for the 5 between a 4 and a 6, or for the second tile of
the pair). A hand waiting for two or more kinds of tile gets nothing extra.

### Pungs {#CC-SCORE-PUNG}

| Pung of                                        | Exposed | Concealed |
| ---------------------------------------------- | ------- | --------- |
| Simples (2 to 8)                               | 2       | 4         |
| Terminals (1 or 9) or honours (Winds, Dragons) | 4       | 8         |

**Decision:** a Pung completed by claiming the **winning discard** counts as **exposed**, even
though its other two tiles were in the hand.

### Kongs {#CC-SCORE-KONG}

| Kong of              | Exposed | Concealed |
| -------------------- | ------- | --------- |
| Simples (2 to 8)     | 8       | 16        |
| Terminals or honours | 16      | 32        |

A Kong claimed from a discard, or made by adding a tile to an exposed Pung, is exposed. Only a
Kong of four tiles drawn by the player is concealed (CC-KONG-CONCEALED).

### Chows {#CC-SCORE-CHOW}

Chows score **no points**. They help a hand go out but add nothing to its score.

### Valuable pairs {#CC-SCORE-PAIR-VALUE}

A pair of **Dragons**, of **your seat wind** or of **the prevailing wind** scores **2 points**. Any
other pair scores nothing.

**Decision:** a pair of a wind that is both your seat wind and the prevailing wind (a
**double-wind pair**, such as East Wind for East in the East round) scores **4 points**: 2 for
each reason.

### Flowers and Seasons {#CC-SCORE-BONUS-TILE}

Each Flower or Season a player has set aside scores **4 points**.

### Doubles {#CC-SCORE-DOUBLES}

**Decision:** these are the doubles. Each counts **once**, except One suit only, which counts as
**3 doubles** (×8). A Pung or Kong of a wind that is both your seat wind and the prevailing wind
earns both wind doubles.

#### Pung or Kong of Dragons {#CC-DOUBLE-DRAGON}

1 double for each Pung or Kong of Dragons.

#### Pung or Kong of your seat wind {#CC-DOUBLE-SEAT-WIND}

1 double.

#### Pung or Kong of the prevailing wind {#CC-DOUBLE-PREVAILING-WIND}

1 double.

#### Your own Flower {#CC-DOUBLE-OWN-FLOWER}

1 double for holding the Flower with your seat's number (East 1, South 2, West 3, North 4).

#### Your own Season {#CC-DOUBLE-OWN-SEASON}

1 double for holding the Season with your seat's number.

#### All four Flowers {#CC-DOUBLE-ALL-FLOWERS}

1 double, on top of the own-Flower double.

#### All four Seasons {#CC-DOUBLE-ALL-SEASONS}

1 double, on top of the own-Season double.

#### All Pungs {#CC-DOUBLE-ALL-PUNGS}

1 double (winner only): four Pungs or Kongs and a pair, with no Chows.

#### Fully concealed hand {#CC-DOUBLE-CONCEALED}

1 double (winner only). **Decision:** the hand qualifies if **no set was claimed before the
winning tile**. Concealed Kongs are allowed, and winning on a discard still counts.

#### One suit plus honours {#CC-DOUBLE-ONE-SUIT-HONOURS}

1 double (winner only): every suit tile comes from one suit, and the hand has at least one honour.

#### One suit only {#CC-DOUBLE-ONE-SUIT}

3 doubles (winner only): every tile comes from one suit, with no honours.

#### Winning on the last tile of the wall {#CC-DOUBLE-LAST-TILE}

1 double (winner only). **Decision:** this applies to drawing the **last tile of the live wall**,
and to claiming the **discard made just after it** (CC-WALL-EXHAUSTED).

#### Winning on a loose tile {#CC-DOUBLE-LOOSE-TILE}

1 double (winner only): winning with the replacement tile drawn after a Kong
(CC-KONG-REPLACEMENT).

#### Robbing the Kong {#CC-DOUBLE-ROBBING-KONG}

1 double (winner only): winning on the tile another player added to an exposed Pung
(CC-KONG-ROBBING).

### The limit {#CC-LIMIT}

**Decision:** the limit is **1,000**. It caps **every** score, the winner's and the losers', after
the doubles and **before** East's payments are doubled (CC-SETTLE-DEALER-DOUBLE). East can
therefore pay or collect up to 2,000 in one payment.

### Limit hands

**Decision:** these six limit hands are recognised. Each one scores the limit outright, whatever
its points and doubles would be. Thirteen Orphans is a complete hand even though it is not four
sets and a pair.

#### Thirteen Orphans {#CC-LIMIT-THIRTEEN-ORPHANS}

One each of the 1 and 9 of every suit, the four Winds and the three Dragons (13 tiles), plus one
more of any of them. It must be fully concealed.

#### Heavenly Hand {#CC-LIMIT-HEAVENLY}

East's 14 dealt tiles (after bonus tiles are replaced) are already a complete hand.

#### Earthly Hand {#CC-LIMIT-EARTHLY}

**Decision:** a player other than East wins by claiming **East's first discard** of the hand.

#### Four Kongs {#CC-LIMIT-FOUR-KONGS}

Four Kongs, concealed or exposed, plus a pair.

#### All Honours {#CC-LIMIT-ALL-HONOURS}

Every set and the pair are Winds or Dragons.

#### Nine Gates {#CC-LIMIT-NINE-GATES}

A fully concealed hand of one suit holding 1-1-1-2-3-4-5-6-7-8-9-9-9, completed by any tile of
that suit.

### The losers' scores {#CC-SCORE-LOSERS}

The losers also score the tiles they hold, so they can settle with each other.

**Decision:** a loser counts the points for their **sets** (exposed, and concealed ones complete in
the hand), **valuable pairs** and **bonus tiles**. They get the doubles for **honour Pungs and
Kongs** and for **Flowers and Seasons**. They get no points for going out, self-draw or a single
wait, and none of the doubles marked "winner only". A loser's score is capped at the limit too.

## Settlement

### Paying the winner {#CC-SETTLE-WINNER}

Every loser pays the winner the winner's score. It makes no difference who discarded the winning
tile.

### The losers settle with each other {#CC-SETTLE-LOSERS}

Then each pair of losers settles the difference between their two scores: the lower-scoring
player pays the higher-scoring player the difference.

### East pays and receives double {#CC-SETTLE-DEALER-DOUBLE}

Every payment **to or from East** (the dealer) is **doubled**: when East wins, when East loses to
the winner, and when East settles with another loser.

### Starting score {#CC-SCORE-START}

**Decision:** every player starts the game with **2,000**. Scores may go **below zero** and play
continues; nobody is knocked out. Payments only move points between players, so the four scores
always add up to 8,000.

## Rotation

### Passing the deal {#CC-ROTATION}

- **East wins**: East keeps the deal, and the seats keep their winds.
- **A drawn hand** (CC-WALL-EXHAUSTED): East keeps the deal. **Decision:** a drawn hand **does not
  count** towards moving the game on.
- **Anyone else wins**: the deal passes to the player on East's right (South), who becomes the new
  East. Every seat wind moves on by one.
- **The prevailing wind** starts as East. It moves to the next wind once the deal has been held by
  all four players and passes back to the player who first dealt in that round.
- **The game ends** when the North round finishes, or after the East round in the shorter East-only
  game.

## Worked examples

Each example shows the hand, every scoring line and the rule it comes from, the total, and the
settlement. East is always the dealer. "Exposed" means the set was claimed or shown; every other
set was concealed in the hand. Unless the example says otherwise, the losers' scores are given
rather than worked out (examples 34 and 35 work them out).

**Corrections in v1.0.1** (2026-12-28, found while turning the examples into tests; no rule
changed): Example 20 could not be won on a discard as written, so the winning discard now completes
the Pung of 1 Dots, which counts as exposed (64, not 72). Examples 8–12, 14, 16–19, 25, 26 and 35
had no exposed set, which under CC-DOUBLE-CONCEALED would earn a double they did not show; one Chow
in each is now exposed, and their totals are unchanged.

#### Example 1: The plainest win {#CC-EX-01}

**Situation**: South wins by claiming a discard from West. Prevailing wind: East. Uses: CC-SCORE-MAHJONG, CC-SCORE-CHOW.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Bamboo; Chow 6-7-8 Dots (exposed); Chow 2-3-4 Dots; Pair of 5 Bamboo. Bonus tiles: none.

| Points                    |        | Rule             |
| ------------------------- | ------ | ---------------- |
| Going out (Mah Jong)      | 20     | CC-SCORE-MAHJONG |
| Chow 1-2-3 Characters     | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Bamboo         | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Dots (exposed) | 0      | CC-SCORE-CHOW    |
| Chow 2-3-4 Dots           | 0      | CC-SCORE-CHOW    |
| **Base points**           | **20** |                  |

**Total**: **20** (no doubles).

**Settlement**: losers' scores: East 0, West 0, North 0.

- East pays South 40 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 20 (CC-SETTLE-WINNER)
- North pays South 20 (CC-SETTLE-WINNER)
- Net: East -40, South +80, West -20, North -20.

#### Example 2: Self-draw and a single wait {#CC-EX-02}

**Situation**: West wins by drawing the 5 Bamboo from the wall, the only tile that completes the pair. Prevailing wind: East. Uses: CC-SCORE-SELF-DRAW, CC-SCORE-SINGLE-WAIT.

**Hand**: Chow 1-2-3 Characters (exposed); Chow 4-5-6 Bamboo; Chow 7-8-9 Dots; Chow 3-4-5 Dots; Pair of 5 Bamboo. Bonus tiles: none.

| Points                                          |        | Rule                 |
| ----------------------------------------------- | ------ | -------------------- |
| Going out (Mah Jong)                            | 20     | CC-SCORE-MAHJONG     |
| Self-draw                                       | 2      | CC-SCORE-SELF-DRAW   |
| Winning on the only possible tile (single wait) | 2      | CC-SCORE-SINGLE-WAIT |
| Chow 1-2-3 Characters (exposed)                 | 0      | CC-SCORE-CHOW        |
| Chow 4-5-6 Bamboo                               | 0      | CC-SCORE-CHOW        |
| Chow 7-8-9 Dots                                 | 0      | CC-SCORE-CHOW        |
| Chow 3-4-5 Dots                                 | 0      | CC-SCORE-CHOW        |
| **Base points**                                 | **24** |                      |

**Total**: **24** (no doubles).

**Settlement**: losers' scores: East 0, South 0, North 0.

- East pays West 48 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 24 (CC-SETTLE-WINNER)
- North pays West 24 (CC-SETTLE-WINNER)
- Net: East -48, South -24, West +96, North -24.

#### Example 3: Pungs of simples, exposed and concealed {#CC-EX-03}

**Situation**: South wins by claiming a discard from North that completes a Chow. Prevailing wind: East. Uses: CC-SCORE-PUNG.

**Hand**: Pung of 3 Dots (exposed); Pung of 6 Bamboo (concealed); Chow 1-2-3 Characters; Chow 4-5-6 Characters (exposed); Pair of 8 Dots. Bonus tiles: none.

| Points                          |        | Rule             |
| ------------------------------- | ------ | ---------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG |
| Pung of 3 Dots (exposed)        | 2      | CC-SCORE-PUNG    |
| Pung of 6 Bamboo (concealed)    | 4      | CC-SCORE-PUNG    |
| Chow 1-2-3 Characters           | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Characters (exposed) | 0      | CC-SCORE-CHOW    |
| **Base points**                 | **26** |                  |

**Total**: **26** (no doubles).

**Settlement**: losers' scores: East 4, West 2, North 0.

- East pays South 52 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 26 (CC-SETTLE-WINNER)
- North pays South 26 (CC-SETTLE-WINNER)
- West pays East 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays West 2 (CC-SETTLE-LOSERS)
- Net: East -40, South +104, West -28, North -36.

#### Example 4: Pungs of terminals {#CC-EX-04}

**Situation**: North wins by claiming a discard from East. Prevailing wind: East. Uses: CC-SCORE-PUNG.

**Hand**: Pung of 1 Characters (exposed); Pung of 9 Bamboo (concealed); Chow 2-3-4 Dots; Chow 6-7-8 Dots; Pair of 5 Characters. Bonus tiles: none.

| Points                         |        | Rule             |
| ------------------------------ | ------ | ---------------- |
| Going out (Mah Jong)           | 20     | CC-SCORE-MAHJONG |
| Pung of 1 Characters (exposed) | 4      | CC-SCORE-PUNG    |
| Pung of 9 Bamboo (concealed)   | 8      | CC-SCORE-PUNG    |
| Chow 2-3-4 Dots                | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Dots                | 0      | CC-SCORE-CHOW    |
| **Base points**                | **32** |                  |

**Total**: **32** (no doubles).

**Settlement**: losers' scores: East 8, South 4, West 0.

- East pays North 64 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 32 (CC-SETTLE-WINNER)
- West pays North 32 (CC-SETTLE-WINNER)
- South pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays East 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays South 4 (CC-SETTLE-LOSERS)
- Net: East -40, South -36, West -52, North +128.

#### Example 5: A Pung of a wind that is not yours {#CC-EX-05}

**Situation**: West wins by claiming a discard from South. Prevailing wind: East. Uses: CC-SCORE-PUNG.

**Hand**: Pung of North Wind (exposed); Chow 1-2-3 Bamboo; Chow 3-4-5 Dots; Chow 7-8-9 Characters (exposed); Pair of 2 Dots. Bonus tiles: none.

| Points                          |        | Rule             |
| ------------------------------- | ------ | ---------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG |
| Pung of North Wind (exposed)    | 4      | CC-SCORE-PUNG    |
| Chow 1-2-3 Bamboo               | 0      | CC-SCORE-CHOW    |
| Chow 3-4-5 Dots                 | 0      | CC-SCORE-CHOW    |
| Chow 7-8-9 Characters (exposed) | 0      | CC-SCORE-CHOW    |
| **Base points**                 | **24** |                  |

**Total**: **24** (no doubles).

**Settlement**: losers' scores: East 0, South 6, North 2.

- East pays West 48 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 24 (CC-SETTLE-WINNER)
- North pays West 24 (CC-SETTLE-WINNER)
- East pays South 12 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- East pays North 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays South 4 (CC-SETTLE-LOSERS)
- Net: East -64, South -8, West +96, North -24.

#### Example 6: Kongs of simples {#CC-EX-06}

**Situation**: North wins by claiming a discard from West. Prevailing wind: South. Uses: CC-SCORE-KONG.

**Hand**: Kong of 4 Characters (exposed); Kong of 7 Dots (concealed); Chow 1-2-3 Bamboo; Chow 5-6-7 Bamboo; Pair of 9 Dots. Bonus tiles: none.

| Points                         |        | Rule             |
| ------------------------------ | ------ | ---------------- |
| Going out (Mah Jong)           | 20     | CC-SCORE-MAHJONG |
| Kong of 4 Characters (exposed) | 8      | CC-SCORE-KONG    |
| Kong of 7 Dots (concealed)     | 16     | CC-SCORE-KONG    |
| Chow 1-2-3 Bamboo              | 0      | CC-SCORE-CHOW    |
| Chow 5-6-7 Bamboo              | 0      | CC-SCORE-CHOW    |
| **Base points**                | **44** |                  |

**Total**: **44** (no doubles).

**Settlement**: losers' scores: East 0, South 10, West 4.

- East pays North 88 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 44 (CC-SETTLE-WINNER)
- West pays North 44 (CC-SETTLE-WINNER)
- East pays South 20 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- East pays West 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays South 6 (CC-SETTLE-LOSERS)
- Net: East -116, South -18, West -42, North +176.

#### Example 7: Kongs of terminals and honours {#CC-EX-07}

**Situation**: South wins by drawing the winning tile from the wall. Prevailing wind: East. Uses: CC-SCORE-KONG, CC-SCORE-SELF-DRAW.

**Hand**: Kong of 9 Characters (exposed); Kong of West Wind (concealed); Chow 2-3-4 Bamboo; Chow 5-6-7 Dots; Pair of 3 Characters. Bonus tiles: none.

| Points                         |        | Rule               |
| ------------------------------ | ------ | ------------------ |
| Going out (Mah Jong)           | 20     | CC-SCORE-MAHJONG   |
| Self-draw                      | 2      | CC-SCORE-SELF-DRAW |
| Kong of 9 Characters (exposed) | 16     | CC-SCORE-KONG      |
| Kong of West Wind (concealed)  | 32     | CC-SCORE-KONG      |
| Chow 2-3-4 Bamboo              | 0      | CC-SCORE-CHOW      |
| Chow 5-6-7 Dots                | 0      | CC-SCORE-CHOW      |
| **Base points**                | **70** |                    |

**Total**: **70** (no doubles).

**Settlement**: losers' scores: East 0, West 0, North 8.

- East pays South 140 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 70 (CC-SETTLE-WINNER)
- North pays South 70 (CC-SETTLE-WINNER)
- East pays North 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays North 8 (CC-SETTLE-LOSERS)
- Net: East -156, South +280, West -78, North -46.

#### Example 8: A pair of Dragons {#CC-EX-08}

**Situation**: East wins by claiming a discard from North. Prevailing wind: East. Uses: CC-SCORE-PAIR-VALUE.

**Hand**: Chow 1-2-3 Dots; Chow 4-5-6 Dots (exposed); Chow 3-4-5 Bamboo; Chow 6-7-8 Characters; Pair of Green Dragons. Bonus tiles: none.

| Points                    |        | Rule                |
| ------------------------- | ------ | ------------------- |
| Going out (Mah Jong)      | 20     | CC-SCORE-MAHJONG    |
| Chow 1-2-3 Dots           | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Dots (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 3-4-5 Bamboo         | 0      | CC-SCORE-CHOW       |
| Chow 6-7-8 Characters     | 0      | CC-SCORE-CHOW       |
| Pair of Green Dragons     | 2      | CC-SCORE-PAIR-VALUE |
| **Base points**           | **22** |                     |

**Total**: **22** (no doubles).

**Settlement**: losers' scores: South 0, West 4, North 0.

- South pays East 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays East 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- North pays East 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 4 (CC-SETTLE-LOSERS)
- North pays West 4 (CC-SETTLE-LOSERS)
- Net: East +132, South -48, West -36, North -48.
- Rotation: East won, so East keeps the deal (CC-ROTATION).

#### Example 9: A pair of your seat wind {#CC-EX-09}

**Situation**: South wins by claiming a discard from East. Prevailing wind: East. Uses: CC-SCORE-PAIR-VALUE.

**Hand**: Chow 2-3-4 Characters; Chow 6-7-8 Characters (exposed); Chow 1-2-3 Bamboo; Chow 4-5-6 Dots; Pair of South Wind. Bonus tiles: none.

| Points                          |        | Rule                |
| ------------------------------- | ------ | ------------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG    |
| Chow 2-3-4 Characters           | 0      | CC-SCORE-CHOW       |
| Chow 6-7-8 Characters (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 1-2-3 Bamboo               | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Dots                 | 0      | CC-SCORE-CHOW       |
| Pair of South Wind              | 2      | CC-SCORE-PAIR-VALUE |
| **Base points**                 | **22** |                     |

**Total**: **22** (no doubles).

**Settlement**: losers' scores: East 2, West 0, North 0.

- East pays South 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 22 (CC-SETTLE-WINNER)
- North pays South 22 (CC-SETTLE-WINNER)
- West pays East 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- Net: East -36, South +88, West -26, North -26.
- Rotation: South won, so the deal passes: South becomes the new East (CC-ROTATION).

#### Example 10: A pair of the prevailing wind {#CC-EX-10}

**Situation**: West wins by claiming a discard from South. Prevailing wind: South. Uses: CC-SCORE-PAIR-VALUE.

**Hand**: Chow 3-4-5 Characters; Chow 7-8-9 Bamboo (exposed); Chow 1-2-3 Dots; Chow 5-6-7 Dots; Pair of South Wind. Bonus tiles: none.

| Points                      |        | Rule                |
| --------------------------- | ------ | ------------------- |
| Going out (Mah Jong)        | 20     | CC-SCORE-MAHJONG    |
| Chow 3-4-5 Characters       | 0      | CC-SCORE-CHOW       |
| Chow 7-8-9 Bamboo (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 1-2-3 Dots             | 0      | CC-SCORE-CHOW       |
| Chow 5-6-7 Dots             | 0      | CC-SCORE-CHOW       |
| Pair of South Wind          | 2      | CC-SCORE-PAIR-VALUE |
| **Base points**             | **22** |                     |

**Total**: **22** (no doubles).

**Settlement**: losers' scores: East 0, South 0, North 0.

- East pays West 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 22 (CC-SETTLE-WINNER)
- North pays West 22 (CC-SETTLE-WINNER)
- Net: East -44, South -22, West +88, North -22.

#### Example 11: A double-wind pair {#CC-EX-11}

**Situation**: East wins by claiming a discard from South. Prevailing wind: East. Uses: CC-SCORE-PAIR-VALUE.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Characters (exposed); Chow 2-3-4 Bamboo; Chow 6-7-8 Dots; Pair of East Wind. Bonus tiles: none.

| Points                          |        | Rule                |
| ------------------------------- | ------ | ------------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG    |
| Chow 1-2-3 Characters           | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Characters (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 2-3-4 Bamboo               | 0      | CC-SCORE-CHOW       |
| Chow 6-7-8 Dots                 | 0      | CC-SCORE-CHOW       |
| Pair of East Wind               | 4      | CC-SCORE-PAIR-VALUE |
| **Base points**                 | **24** |                     |

**Total**: **24** (no doubles).

**Settlement**: losers' scores: South 0, West 0, North 0.

- South pays East 48 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays East 48 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- North pays East 48 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- Net: East +144, South -48, West -48, North -48.

#### Example 12: Flowers and Seasons that are not yours {#CC-EX-12}

**Situation**: North wins by claiming a discard from West. Prevailing wind: East. Uses: CC-SCORE-BONUS-TILE.

**Hand**: Chow 1-2-3 Bamboo; Chow 4-5-6 Bamboo (exposed); Chow 7-8-9 Characters; Chow 2-3-4 Dots; Pair of 6 Characters. Bonus tiles: Plum (Flower 1), Summer (Season 2).

| Points                      |        | Rule                |
| --------------------------- | ------ | ------------------- |
| Going out (Mah Jong)        | 20     | CC-SCORE-MAHJONG    |
| Chow 1-2-3 Bamboo           | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Bamboo (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 7-8-9 Characters       | 0      | CC-SCORE-CHOW       |
| Chow 2-3-4 Dots             | 0      | CC-SCORE-CHOW       |
| Plum (Flower 1)             | 4      | CC-SCORE-BONUS-TILE |
| Summer (Season 2)           | 4      | CC-SCORE-BONUS-TILE |
| **Base points**             | **28** |                     |

**Total**: **28** (no doubles).

**Settlement**: losers' scores: East 4, South 4, West 0.

- East pays North 56 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 28 (CC-SETTLE-WINNER)
- West pays North 28 (CC-SETTLE-WINNER)
- West pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays South 4 (CC-SETTLE-LOSERS)
- Net: East -48, South -24, West -40, North +112.

#### Example 13: A Pung of Dragons {#CC-EX-13}

**Situation**: South wins by claiming a discard from North. Prevailing wind: East. Uses: CC-DOUBLE-DRAGON.

**Hand**: Pung of Red Dragons (exposed); Chow 1-2-3 Characters; Chow 5-6-7 Bamboo; Chow 3-4-5 Dots; Pair of 8 Bamboo. Bonus tiles: none.

| Points                        |        | Rule             |
| ----------------------------- | ------ | ---------------- |
| Going out (Mah Jong)          | 20     | CC-SCORE-MAHJONG |
| Pung of Red Dragons (exposed) | 4      | CC-SCORE-PUNG    |
| Chow 1-2-3 Characters         | 0      | CC-SCORE-CHOW    |
| Chow 5-6-7 Bamboo             | 0      | CC-SCORE-CHOW    |
| Chow 3-4-5 Dots               | 0      | CC-SCORE-CHOW    |
| **Base points**               | **24** |                  |

| Doubles             |     | Rule             |
| ------------------- | --- | ---------------- |
| Pung of Red Dragons | ×2  | CC-DOUBLE-DRAGON |

**Total**: 24 × 2¹ = 48, so **48**.

**Settlement**: losers' scores: East 0, West 2, North 0.

- East pays South 96 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 48 (CC-SETTLE-WINNER)
- North pays South 48 (CC-SETTLE-WINNER)
- East pays West 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays West 2 (CC-SETTLE-LOSERS)
- Net: East -100, South +192, West -42, North -50.

#### Example 14: A Pung of your seat wind {#CC-EX-14}

**Situation**: North wins by claiming a discard from East. Prevailing wind: East. Uses: CC-DOUBLE-SEAT-WIND.

**Hand**: Pung of North Wind (concealed); Chow 2-3-4 Characters; Chow 6-7-8 Characters (exposed); Chow 1-2-3 Dots; Pair of 4 Bamboo. Bonus tiles: none.

| Points                          |        | Rule             |
| ------------------------------- | ------ | ---------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG |
| Pung of North Wind (concealed)  | 8      | CC-SCORE-PUNG    |
| Chow 2-3-4 Characters           | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Characters (exposed) | 0      | CC-SCORE-CHOW    |
| Chow 1-2-3 Dots                 | 0      | CC-SCORE-CHOW    |
| **Base points**                 | **28** |                  |

| Doubles                             |     | Rule                |
| ----------------------------------- | --- | ------------------- |
| Pung of your seat wind (North Wind) | ×2  | CC-DOUBLE-SEAT-WIND |

**Total**: 28 × 2¹ = 56, so **56**.

**Settlement**: losers' scores: East 4, South 0, West 0.

- East pays North 112 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 56 (CC-SETTLE-WINNER)
- West pays North 56 (CC-SETTLE-WINNER)
- South pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- Net: East -96, South -64, West -64, North +224.

#### Example 15: A Pung of the prevailing wind {#CC-EX-15}

**Situation**: West wins by claiming a discard from North. Prevailing wind: South. Uses: CC-DOUBLE-PREVAILING-WIND.

**Hand**: Pung of South Wind (exposed); Chow 3-4-5 Bamboo; Chow 6-7-8 Bamboo; Chow 2-3-4 Dots; Pair of 9 Characters. Bonus tiles: none.

| Points                       |        | Rule             |
| ---------------------------- | ------ | ---------------- |
| Going out (Mah Jong)         | 20     | CC-SCORE-MAHJONG |
| Pung of South Wind (exposed) | 4      | CC-SCORE-PUNG    |
| Chow 3-4-5 Bamboo            | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Bamboo            | 0      | CC-SCORE-CHOW    |
| Chow 2-3-4 Dots              | 0      | CC-SCORE-CHOW    |
| **Base points**              | **24** |                  |

| Doubles                                  |     | Rule                      |
| ---------------------------------------- | --- | ------------------------- |
| Pung of the prevailing wind (South Wind) | ×2  | CC-DOUBLE-PREVAILING-WIND |

**Total**: 24 × 2¹ = 48, so **48**.

**Settlement**: losers' scores: East 0, South 4, North 2.

- East pays West 96 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 48 (CC-SETTLE-WINNER)
- North pays West 48 (CC-SETTLE-WINNER)
- East pays South 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- East pays North 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays South 2 (CC-SETTLE-LOSERS)
- Net: East -108, South -38, West +192, North -46.

#### Example 16: A double-wind Pung counts twice {#CC-EX-16}

**Situation**: East wins by drawing the winning tile from the wall. Prevailing wind: East. Uses: CC-DOUBLE-SEAT-WIND, CC-DOUBLE-PREVAILING-WIND.

**Hand**: Pung of East Wind (concealed); Chow 1-2-3 Characters; Chow 4-5-6 Bamboo (exposed); Chow 7-8-9 Dots; Pair of 2 Dots. Bonus tiles: none.

| Points                        |        | Rule               |
| ----------------------------- | ------ | ------------------ |
| Going out (Mah Jong)          | 20     | CC-SCORE-MAHJONG   |
| Self-draw                     | 2      | CC-SCORE-SELF-DRAW |
| Pung of East Wind (concealed) | 8      | CC-SCORE-PUNG      |
| Chow 1-2-3 Characters         | 0      | CC-SCORE-CHOW      |
| Chow 4-5-6 Bamboo (exposed)   | 0      | CC-SCORE-CHOW      |
| Chow 7-8-9 Dots               | 0      | CC-SCORE-CHOW      |
| **Base points**               | **30** |                    |

| Doubles                                 |     | Rule                      |
| --------------------------------------- | --- | ------------------------- |
| Pung of your seat wind (East Wind)      | ×2  | CC-DOUBLE-SEAT-WIND       |
| Pung of the prevailing wind (East Wind) | ×2  | CC-DOUBLE-PREVAILING-WIND |

**Total**: 30 × 2² = 120, so **120**.

**Settlement**: losers' scores: South 0, West 0, North 4.

- South pays East 240 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays East 240 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- North pays East 240 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 4 (CC-SETTLE-LOSERS)
- West pays North 4 (CC-SETTLE-LOSERS)
- Net: East +720, South -244, West -244, North -232.
- Rotation: East won, so East keeps the deal (CC-ROTATION).

#### Example 17: Your own Flower and your own Season {#CC-EX-17}

**Situation**: West wins by claiming a discard from South. Prevailing wind: East. Uses: CC-DOUBLE-OWN-FLOWER, CC-DOUBLE-OWN-SEASON, CC-SCORE-BONUS-TILE.

**Hand**: Chow 1-2-3 Dots; Chow 4-5-6 Dots (exposed); Chow 2-3-4 Characters; Chow 6-7-8 Bamboo; Pair of 7 Characters. Bonus tiles: Chrysanthemum (Flower 3), Autumn (Season 3), Plum (Flower 1).

| Points                    |        | Rule                |
| ------------------------- | ------ | ------------------- |
| Going out (Mah Jong)      | 20     | CC-SCORE-MAHJONG    |
| Chow 1-2-3 Dots           | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Dots (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 2-3-4 Characters     | 0      | CC-SCORE-CHOW       |
| Chow 6-7-8 Bamboo         | 0      | CC-SCORE-CHOW       |
| Chrysanthemum (Flower 3)  | 4      | CC-SCORE-BONUS-TILE |
| Autumn (Season 3)         | 4      | CC-SCORE-BONUS-TILE |
| Plum (Flower 1)           | 4      | CC-SCORE-BONUS-TILE |
| **Base points**           | **32** |                     |

| Doubles         |     | Rule                 |
| --------------- | --- | -------------------- |
| Your own Flower | ×2  | CC-DOUBLE-OWN-FLOWER |
| Your own Season | ×2  | CC-DOUBLE-OWN-SEASON |

**Total**: 32 × 2² = 128, so **128**.

**Settlement**: losers' scores: East 4, South 0, North 0.

- East pays West 256 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 128 (CC-SETTLE-WINNER)
- North pays West 128 (CC-SETTLE-WINNER)
- South pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- Net: East -240, South -136, West +512, North -136.

#### Example 18: All four Flowers {#CC-EX-18}

**Situation**: North wins by claiming a discard from West. Prevailing wind: East. Uses: CC-DOUBLE-ALL-FLOWERS, CC-DOUBLE-OWN-FLOWER.

**Hand**: Chow 1-2-3 Bamboo; Chow 4-5-6 Characters (exposed); Chow 7-8-9 Characters; Chow 3-4-5 Dots; Pair of 6 Dots. Bonus tiles: Plum (Flower 1), Orchid (Flower 2), Chrysanthemum (Flower 3), Bamboo (Flower 4).

| Points                          |        | Rule                |
| ------------------------------- | ------ | ------------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG    |
| Chow 1-2-3 Bamboo               | 0      | CC-SCORE-CHOW       |
| Chow 4-5-6 Characters (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 7-8-9 Characters           | 0      | CC-SCORE-CHOW       |
| Chow 3-4-5 Dots                 | 0      | CC-SCORE-CHOW       |
| Plum (Flower 1)                 | 4      | CC-SCORE-BONUS-TILE |
| Orchid (Flower 2)               | 4      | CC-SCORE-BONUS-TILE |
| Chrysanthemum (Flower 3)        | 4      | CC-SCORE-BONUS-TILE |
| Bamboo (Flower 4)               | 4      | CC-SCORE-BONUS-TILE |
| **Base points**                 | **36** |                     |

| Doubles          |     | Rule                  |
| ---------------- | --- | --------------------- |
| Your own Flower  | ×2  | CC-DOUBLE-OWN-FLOWER  |
| All four Flowers | ×2  | CC-DOUBLE-ALL-FLOWERS |

**Total**: 36 × 2² = 144, so **144**.

**Settlement**: losers' scores: East 0, South 0, West 4.

- East pays North 288 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 144 (CC-SETTLE-WINNER)
- West pays North 144 (CC-SETTLE-WINNER)
- East pays West 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- South pays West 4 (CC-SETTLE-LOSERS)
- Net: East -296, South -148, West -132, North +576.

#### Example 19: All four Seasons {#CC-EX-19}

**Situation**: South wins by claiming a discard from East. Prevailing wind: East. Uses: CC-DOUBLE-ALL-SEASONS, CC-DOUBLE-OWN-SEASON.

**Hand**: Chow 2-3-4 Bamboo; Chow 5-6-7 Bamboo (exposed); Chow 1-2-3 Dots; Chow 6-7-8 Characters; Pair of 9 Dots. Bonus tiles: Spring (Season 1), Summer (Season 2), Autumn (Season 3), Winter (Season 4).

| Points                      |        | Rule                |
| --------------------------- | ------ | ------------------- |
| Going out (Mah Jong)        | 20     | CC-SCORE-MAHJONG    |
| Chow 2-3-4 Bamboo           | 0      | CC-SCORE-CHOW       |
| Chow 5-6-7 Bamboo (exposed) | 0      | CC-SCORE-CHOW       |
| Chow 1-2-3 Dots             | 0      | CC-SCORE-CHOW       |
| Chow 6-7-8 Characters       | 0      | CC-SCORE-CHOW       |
| Spring (Season 1)           | 4      | CC-SCORE-BONUS-TILE |
| Summer (Season 2)           | 4      | CC-SCORE-BONUS-TILE |
| Autumn (Season 3)           | 4      | CC-SCORE-BONUS-TILE |
| Winter (Season 4)           | 4      | CC-SCORE-BONUS-TILE |
| **Base points**             | **36** |                     |

| Doubles          |     | Rule                  |
| ---------------- | --- | --------------------- |
| Your own Season  | ×2  | CC-DOUBLE-OWN-SEASON  |
| All four Seasons | ×2  | CC-DOUBLE-ALL-SEASONS |

**Total**: 36 × 2² = 144, so **144**.

**Settlement**: losers' scores: East 8, West 0, North 0.

- East pays South 288 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 144 (CC-SETTLE-WINNER)
- North pays South 144 (CC-SETTLE-WINNER)
- West pays East 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- Net: East -256, South +576, West -160, North -160.

#### Example 20: All Pungs {#CC-EX-20}

**Situation**: West wins by claiming a 1 Dots from North, which completes the Pung of 1 Dots, so that Pung counts as exposed (CC-SCORE-PUNG). Prevailing wind: East. Uses: CC-DOUBLE-ALL-PUNGS, CC-SCORE-PUNG.

**Hand**: Pung of 2 Characters (exposed); Pung of 5 Bamboo (exposed); Pung of 8 Dots (concealed); Pung of 1 Dots (completed by the winning discard: exposed); Pair of 3 Bamboo. Bonus tiles: none.

| Points                                                     |        | Rule             |
| ---------------------------------------------------------- | ------ | ---------------- |
| Going out (Mah Jong)                                       | 20     | CC-SCORE-MAHJONG |
| Pung of 2 Characters (exposed)                             | 2      | CC-SCORE-PUNG    |
| Pung of 5 Bamboo (exposed)                                 | 2      | CC-SCORE-PUNG    |
| Pung of 8 Dots (concealed)                                 | 4      | CC-SCORE-PUNG    |
| Pung of 1 Dots (completed by the winning discard: exposed) | 4      | CC-SCORE-PUNG    |
| **Base points**                                            | **32** |                  |

| Doubles              |     | Rule                |
| -------------------- | --- | ------------------- |
| All Pungs (no Chows) | ×2  | CC-DOUBLE-ALL-PUNGS |

**Total**: 32 × 2¹ = 64, so **64**.

**Settlement**: losers' scores: East 0, South 4, North 0.

- East pays West 128 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 64 (CC-SETTLE-WINNER)
- North pays West 64 (CC-SETTLE-WINNER)
- East pays South 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays South 4 (CC-SETTLE-LOSERS)
- Net: East -136, South -52, West +256, North -68.

#### Example 21: A fully concealed hand {#CC-EX-21}

**Situation**: North wins by claiming a discard from East that completes the 3-4-5 Bamboo Chow (no set was claimed before it). Prevailing wind: East. Uses: CC-DOUBLE-CONCEALED.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Characters; Chow 3-4-5 Bamboo; Pung of 7 Dots (concealed); Pair of 9 Bamboo. Bonus tiles: none.

| Points                     |        | Rule             |
| -------------------------- | ------ | ---------------- |
| Going out (Mah Jong)       | 20     | CC-SCORE-MAHJONG |
| Chow 1-2-3 Characters      | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Characters      | 0      | CC-SCORE-CHOW    |
| Chow 3-4-5 Bamboo          | 0      | CC-SCORE-CHOW    |
| Pung of 7 Dots (concealed) | 4      | CC-SCORE-PUNG    |
| **Base points**            | **24** |                  |

| Doubles              |     | Rule                |
| -------------------- | --- | ------------------- |
| Fully concealed hand | ×2  | CC-DOUBLE-CONCEALED |

**Total**: 24 × 2¹ = 48, so **48**.

**Settlement**: losers' scores: East 0, South 0, West 0.

- East pays North 96 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 48 (CC-SETTLE-WINNER)
- West pays North 48 (CC-SETTLE-WINNER)
- Net: East -96, South -48, West -48, North +192.

#### Example 22: One suit plus honours {#CC-EX-22}

**Situation**: West wins by claiming a discard from South. Prevailing wind: East. Uses: CC-DOUBLE-ONE-SUIT-HONOURS, CC-DOUBLE-DRAGON.

**Hand**: Pung of White Dragons (exposed); Chow 1-2-3 Bamboo; Chow 4-5-6 Bamboo; Chow 6-7-8 Bamboo; Pair of 9 Bamboo. Bonus tiles: none.

| Points                          |        | Rule             |
| ------------------------------- | ------ | ---------------- |
| Going out (Mah Jong)            | 20     | CC-SCORE-MAHJONG |
| Pung of White Dragons (exposed) | 4      | CC-SCORE-PUNG    |
| Chow 1-2-3 Bamboo               | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Bamboo               | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Bamboo               | 0      | CC-SCORE-CHOW    |
| **Base points**                 | **24** |                  |

| Doubles               |     | Rule                       |
| --------------------- | --- | -------------------------- |
| Pung of White Dragons | ×2  | CC-DOUBLE-DRAGON           |
| One suit plus honours | ×2  | CC-DOUBLE-ONE-SUIT-HONOURS |

**Total**: 24 × 2² = 96, so **96**.

**Settlement**: losers' scores: East 8, South 0, North 2.

- East pays West 192 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 96 (CC-SETTLE-WINNER)
- North pays West 96 (CC-SETTLE-WINNER)
- South pays East 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 12 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- South pays North 2 (CC-SETTLE-LOSERS)
- Net: East -164, South -114, West +384, North -106.

#### Example 23: One suit only {#CC-EX-23}

**Situation**: North wins by claiming a discard from West. Prevailing wind: East. Uses: CC-DOUBLE-ONE-SUIT.

**Hand**: Chow 1-2-3 Dots; Chow 4-5-6 Dots; Chow 7-8-9 Dots; Pung of 2 Dots (exposed); Pair of 5 Dots. Bonus tiles: none.

| Points                   |        | Rule             |
| ------------------------ | ------ | ---------------- |
| Going out (Mah Jong)     | 20     | CC-SCORE-MAHJONG |
| Chow 1-2-3 Dots          | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Dots          | 0      | CC-SCORE-CHOW    |
| Chow 7-8-9 Dots          | 0      | CC-SCORE-CHOW    |
| Pung of 2 Dots (exposed) | 2      | CC-SCORE-PUNG    |
| **Base points**          | **22** |                  |

| Doubles       |     | Rule               |
| ------------- | --- | ------------------ |
| One suit only | ×8  | CC-DOUBLE-ONE-SUIT |

**Total**: 22 × 2³ = 176, so **176**.

**Settlement**: losers' scores: East 0, South 4, West 0.

- East pays North 352 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 176 (CC-SETTLE-WINNER)
- West pays North 176 (CC-SETTLE-WINNER)
- East pays South 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays South 4 (CC-SETTLE-LOSERS)
- Net: East -360, South -164, West -180, North +704.

#### Example 24: Winning on the last tile of the wall {#CC-EX-24}

**Situation**: South wins by drawing the last tile of the live wall. Prevailing wind: West. Uses: CC-DOUBLE-LAST-TILE, CC-SCORE-SELF-DRAW.

**Hand**: Chow 2-3-4 Characters; Chow 5-6-7 Characters; Chow 3-4-5 Dots; Pung of 6 Bamboo (exposed); Pair of 1 Characters. Bonus tiles: none.

| Points                     |        | Rule               |
| -------------------------- | ------ | ------------------ |
| Going out (Mah Jong)       | 20     | CC-SCORE-MAHJONG   |
| Self-draw                  | 2      | CC-SCORE-SELF-DRAW |
| Chow 2-3-4 Characters      | 0      | CC-SCORE-CHOW      |
| Chow 5-6-7 Characters      | 0      | CC-SCORE-CHOW      |
| Chow 3-4-5 Dots            | 0      | CC-SCORE-CHOW      |
| Pung of 6 Bamboo (exposed) | 2      | CC-SCORE-PUNG      |
| **Base points**            | **24** |                    |

| Doubles                              |     | Rule                |
| ------------------------------------ | --- | ------------------- |
| Winning on the last tile of the wall | ×2  | CC-DOUBLE-LAST-TILE |

**Total**: 24 × 2¹ = 48, so **48**.

**Settlement**: losers' scores: East 0, West 0, North 0.

- East pays South 96 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 48 (CC-SETTLE-WINNER)
- North pays South 48 (CC-SETTLE-WINNER)
- Net: East -96, South +192, West -48, North -48.

#### Example 25: Winning on a loose tile {#CC-EX-25}

**Situation**: East wins by drawing a loose tile after declaring a Kong. Prevailing wind: East. Uses: CC-DOUBLE-LOOSE-TILE, CC-SCORE-KONG, CC-SCORE-SELF-DRAW.

**Hand**: Kong of 8 Characters (concealed); Chow 1-2-3 Bamboo; Chow 4-5-6 Bamboo (exposed); Chow 6-7-8 Dots; Pair of 3 Dots. Bonus tiles: none.

| Points                           |        | Rule               |
| -------------------------------- | ------ | ------------------ |
| Going out (Mah Jong)             | 20     | CC-SCORE-MAHJONG   |
| Self-draw                        | 2      | CC-SCORE-SELF-DRAW |
| Kong of 8 Characters (concealed) | 16     | CC-SCORE-KONG      |
| Chow 1-2-3 Bamboo                | 0      | CC-SCORE-CHOW      |
| Chow 4-5-6 Bamboo (exposed)      | 0      | CC-SCORE-CHOW      |
| Chow 6-7-8 Dots                  | 0      | CC-SCORE-CHOW      |
| **Base points**                  | **38** |                    |

| Doubles                 |     | Rule                 |
| ----------------------- | --- | -------------------- |
| Winning on a loose tile | ×2  | CC-DOUBLE-LOOSE-TILE |

**Total**: 38 × 2¹ = 76, so **76**.

**Settlement**: losers' scores: South 0, West 0, North 0.

- South pays East 152 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays East 152 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- North pays East 152 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- Net: East +456, South -152, West -152, North -152.
- Rotation: East won, so East keeps the deal (CC-ROTATION).

#### Example 26: Robbing the Kong {#CC-EX-26}

**Situation**: West wins by taking the 5 Characters that North added to an exposed Pung, the only tile that fits between the 4 and 6 of Characters. Prevailing wind: East. Uses: CC-DOUBLE-ROBBING-KONG, CC-SCORE-SINGLE-WAIT.

**Hand**: Chow 4-5-6 Characters; Chow 1-2-3 Bamboo (exposed); Chow 7-8-9 Bamboo; Chow 2-3-4 Dots; Pair of Red Dragons. Bonus tiles: none.

| Points                                          |        | Rule                 |
| ----------------------------------------------- | ------ | -------------------- |
| Going out (Mah Jong)                            | 20     | CC-SCORE-MAHJONG     |
| Winning on the only possible tile (single wait) | 2      | CC-SCORE-SINGLE-WAIT |
| Chow 4-5-6 Characters                           | 0      | CC-SCORE-CHOW        |
| Chow 1-2-3 Bamboo (exposed)                     | 0      | CC-SCORE-CHOW        |
| Chow 7-8-9 Bamboo                               | 0      | CC-SCORE-CHOW        |
| Chow 2-3-4 Dots                                 | 0      | CC-SCORE-CHOW        |
| Pair of Red Dragons                             | 2      | CC-SCORE-PAIR-VALUE  |
| **Base points**                                 | **24** |                      |

| Doubles          |     | Rule                   |
| ---------------- | --- | ---------------------- |
| Robbing the Kong | ×2  | CC-DOUBLE-ROBBING-KONG |

**Total**: 24 × 2¹ = 48, so **48**.

**Settlement**: losers' scores: East 0, South 2, North 4.

- East pays West 96 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 48 (CC-SETTLE-WINNER)
- North pays West 48 (CC-SETTLE-WINNER)
- East pays South 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- East pays North 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- South pays North 2 (CC-SETTLE-LOSERS)
- Net: East -108, South -46, West +192, North -38.

#### Example 27: Doubles reach the limit {#CC-EX-27}

**Situation**: South wins by drawing the winning tile from the wall. Prevailing wind: East. Uses: CC-LIMIT, CC-DOUBLE-ONE-SUIT, CC-DOUBLE-ALL-PUNGS, CC-DOUBLE-CONCEALED.

**Hand**: Pung of 1 Characters (concealed); Pung of 3 Characters (concealed); Pung of 5 Characters (concealed); Pung of 9 Characters (concealed); Pair of 7 Characters. Bonus tiles: none.

| Points                           |        | Rule               |
| -------------------------------- | ------ | ------------------ |
| Going out (Mah Jong)             | 20     | CC-SCORE-MAHJONG   |
| Self-draw                        | 2      | CC-SCORE-SELF-DRAW |
| Pung of 1 Characters (concealed) | 8      | CC-SCORE-PUNG      |
| Pung of 3 Characters (concealed) | 4      | CC-SCORE-PUNG      |
| Pung of 5 Characters (concealed) | 4      | CC-SCORE-PUNG      |
| Pung of 9 Characters (concealed) | 8      | CC-SCORE-PUNG      |
| **Base points**                  | **46** |                    |

| Doubles              |     | Rule                |
| -------------------- | --- | ------------------- |
| All Pungs (no Chows) | ×2  | CC-DOUBLE-ALL-PUNGS |
| Fully concealed hand | ×2  | CC-DOUBLE-CONCEALED |
| One suit only        | ×8  | CC-DOUBLE-ONE-SUIT  |

**Total**: 46 × 2⁵ = 1,472, capped at the limit: **1,000** (CC-LIMIT).

**Settlement**: losers' scores: East 0, West 4, North 0.

- East pays South 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 1,000 (CC-SETTLE-WINNER)
- North pays South 1,000 (CC-SETTLE-WINNER)
- East pays West 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays West 4 (CC-SETTLE-LOSERS)
- Net: East -2,008, South +4,000, West -988, North -1,004.

#### Example 28: Thirteen Orphans {#CC-EX-28}

**Situation**: West wins by claiming a discard from North. Prevailing wind: East. Uses: CC-LIMIT-THIRTEEN-ORPHANS, CC-LIMIT.

**Hand**: 1 and 9 of Characters, 1 and 9 of Bamboo, 1 and 9 of Dots, East, South, West and North Winds, Red, Green and White Dragons, plus a second Red Dragon.

**Score**: Thirteen Orphans is a limit hand (CC-LIMIT-THIRTEEN-ORPHANS): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: East 0, South 4, North 0.

- East pays West 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 1,000 (CC-SETTLE-WINNER)
- North pays West 1,000 (CC-SETTLE-WINNER)
- East pays South 8 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays South 4 (CC-SETTLE-LOSERS)
- Net: East -2,008, South -988, West +4,000, North -1,004.

#### Example 29: Heavenly Hand {#CC-EX-29}

**Situation**: East wins with the 14 tiles dealt to them, before any discard. Prevailing wind: East. Uses: CC-LIMIT-HEAVENLY, CC-LIMIT.

**Hand**: East's 14 dealt tiles already form four sets and a pair.

**Score**: Heavenly Hand is a limit hand (CC-LIMIT-HEAVENLY): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: South 0, West 0, North 0.

- South pays East 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays East 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- North pays East 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- Net: East +6,000, South -2,000, West -2,000, North -2,000.
- Rotation: East won, so East keeps the deal (CC-ROTATION).

#### Example 30: Earthly Hand {#CC-EX-30}

**Situation**: North wins by claiming East's first discard. Prevailing wind: East. Uses: CC-LIMIT-EARTHLY, CC-LIMIT.

**Hand**: North's 13 dealt tiles are waiting, and East's first discard completes them.

**Score**: Earthly Hand is a limit hand (CC-LIMIT-EARTHLY): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: East 0, South 0, West 0.

- East pays North 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 1,000 (CC-SETTLE-WINNER)
- West pays North 1,000 (CC-SETTLE-WINNER)
- Net: East -2,000, South -1,000, West -1,000, North +4,000.

#### Example 31: Four Kongs {#CC-EX-31}

**Situation**: South wins by drawing the winning tile from the wall. Prevailing wind: East. Uses: CC-LIMIT-FOUR-KONGS, CC-LIMIT.

**Hand**: Kongs of 2 Characters, 7 Bamboo, 4 Dots and Green Dragons, plus a pair of 9 Dots.

**Score**: Four Kongs is a limit hand (CC-LIMIT-FOUR-KONGS): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: East 0, West 8, North 0.

- East pays South 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 1,000 (CC-SETTLE-WINNER)
- North pays South 1,000 (CC-SETTLE-WINNER)
- East pays West 16 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays West 8 (CC-SETTLE-LOSERS)
- Net: East -2,016, South +4,000, West -976, North -1,008.

#### Example 32: All Honours {#CC-EX-32}

**Situation**: West wins by claiming a discard from South. Prevailing wind: East. Uses: CC-LIMIT-ALL-HONOURS, CC-LIMIT.

**Hand**: Pungs of East Wind, North Wind, Red Dragons and White Dragons, plus a pair of South Wind.

**Score**: All Honours is a limit hand (CC-LIMIT-ALL-HONOURS): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: East 0, South 0, North 2.

- East pays West 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays West 1,000 (CC-SETTLE-WINNER)
- North pays West 1,000 (CC-SETTLE-WINNER)
- East pays North 4 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- South pays North 2 (CC-SETTLE-LOSERS)
- Net: East -2,004, South -1,002, West +4,000, North -994.

#### Example 33: Nine Gates {#CC-EX-33}

**Situation**: North wins by drawing the 5 Bamboo from the wall. Prevailing wind: East. Uses: CC-LIMIT-NINE-GATES, CC-LIMIT.

**Hand**: 1-1-1-2-3-4-5-6-7-8-9-9-9 of Bamboo, all concealed, completed by a 5 Bamboo.

**Score**: Nine Gates is a limit hand (CC-LIMIT-NINE-GATES): the winner scores the limit, **1,000**.

**Settlement**: losers' scores: East 0, South 0, West 0.

- East pays North 2,000 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 1,000 (CC-SETTLE-WINNER)
- West pays North 1,000 (CC-SETTLE-WINNER)
- Net: East -2,000, South -1,000, West -1,000, North +4,000.

#### Example 34: The losers score their own hands {#CC-EX-34}

**Situation**: South wins by claiming a discard from West. Prevailing wind: East. Uses: CC-SCORE-LOSERS, CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE.

**Hand**: Pung of 4 Bamboo (exposed); Chow 1-2-3 Characters; Chow 5-6-7 Dots; Chow 6-7-8 Characters; Pair of 2 Bamboo. Bonus tiles: none.

| Points                     |        | Rule             |
| -------------------------- | ------ | ---------------- |
| Going out (Mah Jong)       | 20     | CC-SCORE-MAHJONG |
| Pung of 4 Bamboo (exposed) | 2      | CC-SCORE-PUNG    |
| Chow 1-2-3 Characters      | 0      | CC-SCORE-CHOW    |
| Chow 5-6-7 Dots            | 0      | CC-SCORE-CHOW    |
| Chow 6-7-8 Characters      | 0      | CC-SCORE-CHOW    |
| **Base points**            | **22** |                  |

**Total**: **22** (no doubles).

**Settlement**: losers' scores: East 64 (a concealed Pung of Red Dragons (8), a double-wind pair of East Wind (4) and Plum (4) make 16; the Dragon Pung and East’s own Flower are 2 doubles: 16 × 2² = 64), West 8 (an exposed Pung of 9 Dots (4) and a concealed Pung of 3 Characters (4): 8), North 0 (nothing that scores: 0).

- East pays South 44 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- West pays South 22 (CC-SETTLE-WINNER)
- North pays South 22 (CC-SETTLE-WINNER)
- West pays East 112 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays East 128 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- North pays West 8 (CC-SETTLE-LOSERS)
- Net: East +196, South +88, West -126, North -158.

#### Example 35: A loser's score is capped too {#CC-EX-35}

**Situation**: North wins by claiming a discard from South. Prevailing wind: East. Uses: CC-LIMIT, CC-SCORE-LOSERS.

**Hand**: Chow 1-2-3 Bamboo; Chow 4-5-6 Bamboo (exposed); Chow 7-8-9 Dots; Chow 2-3-4 Characters; Pair of 5 Dots. Bonus tiles: none.

| Points                      |        | Rule             |
| --------------------------- | ------ | ---------------- |
| Going out (Mah Jong)        | 20     | CC-SCORE-MAHJONG |
| Chow 1-2-3 Bamboo           | 0      | CC-SCORE-CHOW    |
| Chow 4-5-6 Bamboo (exposed) | 0      | CC-SCORE-CHOW    |
| Chow 7-8-9 Dots             | 0      | CC-SCORE-CHOW    |
| Chow 2-3-4 Characters       | 0      | CC-SCORE-CHOW    |
| **Base points**             | **20** |                  |

**Total**: **20** (no doubles).

**Settlement**: losers' scores: East 0, South 1,000 (concealed Kongs of Red and Green Dragons (32 + 32), Orchid and Summer (8): 72 × 2⁴ = 1,152, capped at 1,000), West 0.

- East pays North 40 (CC-SETTLE-WINNER, CC-SETTLE-DEALER-DOUBLE)
- South pays North 20 (CC-SETTLE-WINNER)
- West pays North 20 (CC-SETTLE-WINNER)
- East pays South 2,000 (CC-SETTLE-LOSERS, CC-SETTLE-DEALER-DOUBLE)
- West pays South 1,000 (CC-SETTLE-LOSERS)
- Net: East -2,040, South +2,980, West -1,020, North +80.

#### Example 36: A drawn hand {#CC-EX-36}

**Situation**: the live wall runs out, and nobody wins on the last tile or the last discard.
Prevailing wind: East. Uses: CC-WALL-EXHAUSTED, CC-ROTATION.

**Score**: nobody scores. **Settlement**: no payments. **Rotation**: East keeps the deal, and the
hand does not count towards moving the game on.

#### Example 37: The prevailing wind moves on {#CC-EX-37}

**Situation**: in the East round, the deal has passed East → South → West → North. North (the
fourth dealer) now loses a hand that West wins. Uses: CC-ROTATION, CC-SCORE-START.

**Score and settlement**: as in any hand. **Rotation**: the deal passes back to the player who
first dealt, who becomes East again, and the prevailing wind becomes South. Starting from 2,000
each, the four scores still add up to 8,000.
`,r=e();function i(){return r.jsx(t,{markdown:n})}export{i as ChineseClassicalRulesPage};