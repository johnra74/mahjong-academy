import{t}from"./RulesPage-OLYMMrQh.js";import{m as e}from"./index-ChVef506.js";var n=`# Hong Kong Mahjong: Rules Reference

**Version**: 1.0.1 — Approved 2026-12-29; 1.0.1 approved 2026-12-30 | **Status**: Approved by the product owner, with every
decision below as drafted (spec FR-HK-002, constitution III.7). Changes need the owner's approval. | **Source**: Wikipedia, "Hong Kong mahjong scoring rules" (English), the article's source
text as of 2026-12-29, for every faan value, the stacking rules and the half-spicy faan table. The
article cites the Hong Kong Mahjong Association (香港麻雀協會, hkmahjong.org) for the 10-faan
maximum. The minimum of 3 faan, the 10-faan limit and the half-shooter payment are house rules the
product owner chose (spec Clarifications, 2026-12-29). Where the source says nothing (dealer
rotation, claims, two winners), the rule is a decision recorded below.

**Changes in v1.0.1** (2026-12-30, from the Hong Kong content review, decision O1; approved by the
product owner; no rule changed): added the Chinese names the glossary uses for the minimum to win
(三番起糊), the limit (滿貫), Pung of Dragons (箭刻), limit hands (例牌) and the half-shooter
payment (半銃).

This document is the authoritative statement of the Hong Kong (Old Style, 港式麻雀) rules that
Mahjong Academy teaches and plays (spec FR-HK-002, constitution Article III). Every rule has a
stable id in a \`{#HK-…}\` heading anchor. The rules engine (\`HK_RULES\` in
\`src/engine/rules/ruleIds.ts\`), the coach and the Hong Kong lessons refer to these ids. No Chinese
Classical rule is cited here, even where the two variants agree (FR-HK-007): every rule is written
out in full.

## Decisions

Published Hong Kong tables differ on these points. Each line gives the choice made, then the
alternative. The product owner approved every choice on 2026-12-29; changing one changes the
sections and examples named, and needs the owner's approval.

| #   | Topic                                             | Chosen                                                                                                               | Alternative                                                                                                 | Affects                                      |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| D1  | Minimum to win                                    | 3 faan (owner)                                                                                                       | Other minimums are played (the source: "other minimums are possible")                                       | HK-WIN-MINIMUM-FAAN                          |
| D2  | Limit                                             | 10 faan; anything above is paid as 10 (owner; the source cites the HKMA)                                             | 13 faan, the source's "absolute limit"                                                                      | HK-LIMIT, examples 10, 11, 24–33             |
| D3  | Faan to points                                    | The source's **half-spicy** table (半辣)                                                                             | Full spicy (辣上, 2^faan): high hands worth far more                                                        | HK-FAAN-TABLE, every payment                 |
| D4  | Who pays                                          | **Half-shooter** (owner): discarder 2 × base, the other two 1 × base; self-draw: all three 2 × base                  | The source's own example: discarder pays all on a discard; 1.5 × the table on a self-draw, split three ways | HK-PAY-*                                     |
| D5  | Flowers and the minimum                           | Flower faan **count** towards the 3                                                                                  | Some tables say flowers never count towards the minimum                                                     | Examples 3, 5, 16, 17, 21 would fall below 3 |
| D6  | Concealed hand                                    | 1 faan whenever no set was exposed before the winning tile, won by self-draw or on a discard; stacks with self-drawn | Some tables give it only on a discard win                                                                   | Examples 1, 4, 10, 20, 29                    |
| D7  | All Chows                                         | Every set a Chow; the pair may be anything                                                                           | Some tables also require a pair of no value, or no flowers                                                  | Examples 1, 3, 10, 20                        |
| D8  | Seven Pairs (七對子, 4 faan)                      | **Not used**                                                                                                         | Played in some tables; it is a fifth hand shape the course would have to teach                              | —                                            |
| D9  | Win on a second Kong replacement (槓上槓, 8 faan) | **Not used** (rare)                                                                                                  | The source lists it                                                                                         | —                                            |
| D10 | Seven or eight bonus tiles as an instant win      | **Not used** (the source calls it a custom rule; research R4 had listed all eight as a limit hand)                   | 3 or 13 faan on the spot                                                                                    | —                                            |
| D11 | Dealer and payments                               | No dealer bonus: the dealer pays and is paid like anyone else                                                        | Some tables add a faan or double for the dealer                                                             | HK-PAY-*                                     |
| D12 | Dealer rotation                                   | The dealer keeps the deal after a dealer win **and** after a drawn hand (連莊)                                       | Deal passes after a drawn hand                                                                              | HK-ROTATION, examples 35–37                  |
| D13 | Two players claiming one discard to win           | Head bump (截糊): only the next in turn wins (spec FR-HK-006)                                                        | Multiple winners (一炮多響)                                                                                 | HK-CLAIM-MULTIPLE-WIN, example 23            |
| D14 | Dead wall                                         | 14 tiles, topped up, as in the course's other rule set                                                               | No fixed dead wall: replacements from the end of the wall                                                   | HK-SETUP-WALL                                |
| D15 | Starting totals                                   | Every player starts at 0; totals may go below 0                                                                      | A fixed stake                                                                                               | HK-SCORE-START                               |

## About this variant

Hong Kong Mahjong uses the same 144 tiles, the same sets and the same turn-by-turn play as the
course's Chinese Classical rules. What changes is the scoring. A winning hand is counted in
**faan** (番, often translated "doubles"): each pattern in the hand is worth a number of faan, and
the faan are added up. A complete hand must be worth at least **3 faan** to be declared a win, and
faan above **10** count as 10. The faan total is turned into a payment with a table.

The course teaches this variant as a separate rule set. Its rules are never mixed into a Chinese
Classical hand, lesson or explanation, and the reverse. Japanese Riichi and American Mahjong rules
are not used anywhere.

## Tiles {#HK-TILES-SET}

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

### Set sizes {#HK-MELD-SIZE}

A pair has exactly 2 tiles; a Chow and a Pung have exactly 3; a Kong has exactly 4. A group of any
other size is not a set.

### Pair {#HK-MELD-PAIR}

Two identical tiles. Every standard winning hand has exactly one pair.

### Pung {#HK-MELD-PUNG}

Three identical tiles, from any suit or honor.

### Kong {#HK-MELD-KONG}

Four identical tiles. A Kong counts as one set, and as a Pung for every faan pattern. Because it
uses an extra tile, the player draws a replacement tile (HK-KONG-REPLACEMENT).

### Chow {#HK-MELD-CHOW}

Three tiles of the **same suit** with consecutive ranks, for example 4-5-6 of Bamboo.

### Chows do not wrap around {#HK-MELD-CHOW-NO-WRAP}

Ranks do not continue past 9: 8-9-1 and 9-1-2 are not Chows.

### Chows use suit tiles only {#HK-MELD-CHOW-SUITS-ONLY}

Winds and Dragons have no ranks, so they never form a Chow.

### Bonus tiles never form sets {#HK-MELD-NO-BONUS}

Flowers and Seasons are set aside when drawn and are never part of a set or pair. They can still
be worth faan (HK-FAAN-NO-BONUS, HK-FAAN-OWN-FLOWER, HK-FAAN-ALL-FLOWERS).

### Identical tiles {#HK-MELD-SAME-KIND}

Pairs, Pungs and Kongs are made of identical tiles: the same suit and rank, or the same Wind or
Dragon.

## Hand structure

### Four sets and a pair {#HK-HAND-FOUR-SETS-PAIR}

A standard winning hand is **four sets plus one pair**: 14 tiles, plus one for each Kong. Sets may
be concealed or exposed. A few limit hands have other shapes (HK-LIMIT-THIRTEEN-ORPHANS,
HK-LIMIT-NINE-GATES). A complete hand is not yet a win: it must also be worth the minimum
(HK-WIN-MINIMUM-FAAN).

### Waiting for a tile {#HK-HAND-WAITS}

A hand one tile short of complete is _ready_, and the tiles that would complete it are its
_waits_. A wait is **single** if only one kind of tile completes the hand, and **multiple** if
more do. A kind whose four copies are all visible cannot complete the hand, so it is not a wait.
Under Hong Kong rules a wait is only useful if the hand it completes is worth at least 3 faan.

## Setup

### Building the wall {#HK-SETUP-WALL}

The 144 tiles are shuffled face down and built into four walls, 18 tiles long and 2 high, pushed
together into a square. East throws two dice; counting the seats counter-clockwise from East as 1,
the total picks whose wall is broken, and that player counts the same total of stacks from the
right-hand end of their wall and breaks it there. Tiles are drawn clockwise from the break (the
_live wall_); the section counter-clockwise of the break is the _dead wall_.

**Decision (D14):** the dead wall is **14 tiles** and is topped up: each time a replacement tile is
drawn from it, the last tile of the live wall moves to it. Play always ends with 14 tiles unused.

### Choosing the dealer {#HK-SETUP-DEALER}

The dealer is **East**. For the first hand, each player throws two dice and the highest total
becomes East (ties throw again). The other seat winds follow counter-clockwise: South on East's
right, West opposite, North on East's left. In the app the dice come from the game's seed.

### Dealing {#HK-SETUP-DEAL}

Starting with East and going counter-clockwise, each player takes 4 tiles at a time from the live
wall, three times, then 1 more; East takes 1 extra. **East starts with 14 tiles and everyone else
with 13.** East begins play by discarding, without drawing.

### Replacing bonus tiles {#HK-SETUP-BONUS-REPLACE}

After the deal, starting with East, each player sets every Flower and Season face up beside their
hand and draws the same number of replacement tiles from the dead wall, repeating until nobody
holds a bonus tile. A bonus tile drawn later is set aside and replaced at once.

## Turns

### Turn order {#HK-TURN-ORDER}

Play goes **counter-clockwise**: East, South, West, North, then East again. A claim can move the
turn to another player; play then continues counter-clockwise from the claimer.

### Drawing {#HK-TURN-DRAW}

A turn starts by drawing one tile from the live wall, unless the player has just claimed a discard.
After drawing, a player may declare a win (self-drawn) or a Kong before discarding.

### Discarding {#HK-TURN-DISCARD}

A turn ends by discarding one tile face up, leaving 13 tiles (plus one for each Kong) in the hand
and exposed sets. A player may discard any tile from their concealed hand, but not a tile from an
exposed set.

### Acting out of turn {#HK-TURN-NOT-YOUR-TURN}

Only the player whose turn it is may draw, discard or declare a concealed or added Kong. Anyone
else may only claim the latest discard.

## Claims

### The claim window {#HK-CLAIM-WINDOW}

Only the **latest** discard can be claimed, and only until the next player has drawn. The claimer
exposes the set the tile completes (or shows a winning hand) and then discards, unless they have
won. In the app every player decides before the next draw, and claims are settled together by
priority.

### Chow only from the player on your left {#HK-CLAIM-CHOW-FROM-LEFT}

A discard can be claimed for a Chow only by the next player in turn after the discarder, except
by a claim that wins the hand.

### Pung from anyone {#HK-CLAIM-PUNG-ANY}

Any player holding two tiles identical to the discard may claim it for a Pung.

### Kong from anyone {#HK-CLAIM-KONG-ANY}

Any player holding three tiles identical to the discard may claim it for a Kong, and then draws a
replacement tile.

### Claim priority {#HK-CLAIM-PRIORITY}

A claim to **win** beats a Pung or Kong, and a Pung or Kong beats a Chow. A claim to win must be
for a hand worth at least the minimum (HK-WIN-MINIMUM-FAAN).

### Two players claiming a win {#HK-CLAIM-MULTIPLE-WIN}

**Decision (D13), the "head bump" (截糊):** if two or three players claim the same discard to win,
only one wins: the one **next in turn order** after the discarder.

## Kongs

### Concealed Kong {#HK-KONG-CONCEALED}

A player holding all four copies of a tile may declare a concealed Kong on their own turn. It
counts as concealed.

### Added Kong {#HK-KONG-ADDED}

A player with an exposed Pung who draws the fourth tile may add it on their own turn, making an
exposed Kong. A discard cannot be claimed to add to a Pung.

### Replacement tile {#HK-KONG-REPLACEMENT}

After any Kong, the player draws a replacement tile from the dead wall, then may win, declare
another Kong or discard. A Kong can be declared only while the live wall has a tile left.

### Robbing the Kong {#HK-KONG-ROBBING}

Robbing is allowed on an **added Kong** only: a player who needs the added tile to win may claim
it as if it were a discard. The Kong is not made and the robbed player draws no replacement.
Robbing pays like a win on a discard by the player who added the tile (HK-PAY-ROBBING-KONG).

## End of the hand

### The wall runs out {#HK-WALL-EXHAUSTED}

If the live wall is used up and nobody wins with the last tile or the last discard, the hand is a
**draw**: no payments are made. The dealer keeps the deal (HK-ROTATION).

## Faan

### Counting faan {#HK-FAAN-COUNTING}

A winning hand's faan are the sum of every pattern below that it shows. Patterns stack unless a
section says one includes or replaces another. When the tiles can be read as different sets, the
reading worth the **most faan** is used; if two readings are worth the same, either may be shown.
Faan above the limit count as the limit (HK-LIMIT).

Every faan below comes from the source unless marked as a decision.

### The minimum to win {#HK-WIN-MINIMUM-FAAN}

**A complete hand worth fewer than 3 faan cannot be declared a win**, whether on a discard, by
self-draw or by robbing a Kong (D1). It stays in play, and the player goes on as usual. A hand with
too few faan is sometimes called a "chicken hand" (雞糊). The rule is often stated as "three faan to
win" (三番起糊). Flower and Season faan count towards
the 3 (D5).

### Self-drawn {#HK-FAAN-SELF-DRAWN}

**1 faan** (自摸): the winning tile was drawn from the wall.

### Concealed hand {#HK-FAAN-CONCEALED}

**1 faan** (門前清): no set was exposed before the winning tile. Concealed Kongs do not break it.
**Decision (D6):** it counts on a discard win and on a self-draw, and stacks with self-drawn.

### All Chows {#HK-FAAN-ALL-CHOWS}

**1 faan** (平糊): every set is a Chow. **Decision (D7):** the pair may be any tile.

### No Flowers or Seasons {#HK-FAAN-NO-BONUS}

**1 faan** (無花): the winner has no bonus tile.

### Own Flower {#HK-FAAN-OWN-FLOWER}

**1 faan** (正花): the Flower with the winner's seat number (East 1, South 2, West 3, North 4).

### Own Season {#HK-FAAN-OWN-SEASON}

**1 faan** (正花): the Season with the winner's seat number.

### All four Flowers {#HK-FAAN-ALL-FLOWERS}

**2 faan** (一台花): all four Flowers. It replaces the Own Flower faan, which is not counted as well.

### All four Seasons {#HK-FAAN-ALL-SEASONS}

**2 faan** (一台花): all four Seasons. It replaces the Own Season faan.

### Pung of Dragons {#HK-FAAN-DRAGON}

**1 faan for each** Pung or Kong of Red (紅中), Green (發財) or White (白板) Dragons (箭刻).

### Pung of your seat wind {#HK-FAAN-SEAT-WIND}

**1 faan** (門風): a Pung or Kong of the winner's seat wind.

### Pung of the prevailing wind {#HK-FAAN-PREVAILING-WIND}

**1 faan** (圈風): a Pung or Kong of the prevailing wind. When the seat and prevailing winds are
the same, one Pung earns both: 2 faan.

### Winning on the last tile {#HK-FAAN-LAST-TILE}

**1 faan** (海底撈月): the winning tile is the last tile of the live wall, or the discard made after
it.

### Winning on a replacement tile {#HK-FAAN-KONG-REPLACEMENT}

**2 faan** (槓上開花): the winning tile is the replacement drawn after a Kong. This **includes** the
self-drawn faan, which is not counted as well.

### Robbing the Kong {#HK-FAAN-ROBBING-KONG}

**1 faan** (搶槓): the hand is won by robbing an added Kong (HK-KONG-ROBBING).

### All Pungs {#HK-FAAN-ALL-PUNGS}

**3 faan** (對對糊): every set is a Pung or Kong.

### Mixed one suit {#HK-FAAN-MIXED-ONE-SUIT}

**3 faan** (混一色): every tile is from one suit or is an honor, with at least one of each.

### Pure one suit {#HK-FAAN-PURE-ONE-SUIT}

**7 faan** (清一色): every tile is from one suit.

### Mixed terminals and honors {#HK-FAAN-MIXED-ORPHANS}

**1 faan** (混么九): every tile is a terminal (1 or 9) or an honor, with both kinds present. Such a
hand can only be All Pungs, whose 3 faan are added: 4 in all.

### Small three Dragons {#HK-FAAN-SMALL-DRAGONS}

**5 faan** (小三元): Pungs of two Dragons and a pair of the third. This **includes** the two Dragon
Pungs' faan, which are not counted as well.

### Great three Dragons {#HK-FAAN-GREAT-DRAGONS}

**8 faan** (大三元): Pungs of all three Dragons, **including** their three Dragon faan.

### Small four Winds {#HK-FAAN-SMALL-WINDS}

**6 faan** (小四喜): Pungs of three Winds and a pair of the fourth. This **includes** Mixed one suit,
which the hand always is. The seat-wind, prevailing-wind and All Pungs faan are added if earned.

## The limit

### The limit {#HK-LIMIT}

**10 faan** (滿貫, D2). A hand worth more is paid as 10, and its breakdown says it was capped. A
limit hand (例牌) below is worth 10 outright and earns **no other faan**: not for winds, dragons, flowers or how
it was won. If a hand is more than one limit hand, it is still worth 10.

### Thirteen Orphans {#HK-LIMIT-THIRTEEN-ORPHANS}

**Limit** (十三么): one each of the 1 and 9 of every suit, the four Winds and the three Dragons,
plus any one more of them.

### Great four Winds {#HK-LIMIT-GREAT-WINDS}

**Limit** (大四喜): Pungs or Kongs of all four Winds.

### All honors {#HK-LIMIT-ALL-HONOURS}

**Limit** (字一色): every tile is a Wind or Dragon.

### All terminals {#HK-LIMIT-ALL-TERMINALS}

**Limit** (清么九): every set and the pair are 1s and 9s only.

### Nine Gates {#HK-LIMIT-NINE-GATES}

**Limit** (九子連環): 1-1-1, 2-3-4-5-6-7-8, 9-9-9 of one suit, fully concealed, plus any one more
tile of that suit.

### Four concealed Pungs {#HK-LIMIT-FOUR-CONCEALED-PUNGS}

**Limit** (坎坎糊): four Pungs or Kongs, all concealed. If the hand is won on a discard, the discard
must complete the **pair**; a discard that completes a Pung makes that Pung exposed, and the hand is
then scored normally.

### All Kongs {#HK-LIMIT-ALL-KONGS}

**Limit** (十八羅漢): four Kongs and a pair.

### Heavenly Hand {#HK-LIMIT-HEAVENLY}

**Limit** (天糊): the dealer's 14 dealt tiles (after bonus replacements) are already a winning hand.

### Earthly Hand {#HK-LIMIT-EARTHLY}

**Limit** (地糊): a player other than the dealer wins on the dealer's very first discard, before any
claim.

## Payment

### Faan to points {#HK-FAAN-TABLE}

**Decision (D3):** the faan total (after the limit) gives the hand's **base**, from the source's
half-spicy table (半辣). Payments are shown as points, never money.

| Faan | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  |
| ---- | --- | --- | --- | --- | --- | --- | --- | --- |
| Base | 8   | 16  | 24  | 32  | 48  | 64  | 96  | 128 |

### Win on a discard {#HK-PAY-DISCARD}

**Half-shooter (半銃, D4):** the player who discarded the winning tile pays **2 × base**; each of the
other two pays **1 × base**. The dealer pays and is paid like anyone else (D11).

### Self-drawn win {#HK-PAY-SELF-DRAW}

Each of the other three pays **2 × base**.

### Robbing the Kong {#HK-PAY-ROBBING-KONG}

The player who added the tile to the Kong pays **2 × base**; each of the other two pays **1 × base**.

### Drawn hand {#HK-PAY-DRAWN-HAND}

Nobody pays.

### Starting totals {#HK-SCORE-START}

**Decision (D15):** every player starts the game at **0**. Each hand's payments are added to the
running totals, which always add up to 0 and may go below 0.

## Rotation

### Passing the deal {#HK-ROTATION}

**Decision (D12):**

- **The dealer wins**: the dealer keeps the deal.
- **A drawn hand**: the dealer keeps the deal.
- **Anyone else wins**: the deal passes to the player on the dealer's right (South), who becomes
  East. Every seat wind moves on by one.
- **The prevailing wind** starts as East and moves on once the deal has passed all the way round
  the table and back to the player who first dealt in that round.
- **The game ends** after the North round, or after the East round in the shorter game.

## Worked examples

East is always the dealer and the prevailing wind is East unless an example says otherwise. Each
seat's wind is its name: the South player's seat wind is South, and their own Flower and Season are
number 2. "Exposed" means the set was claimed; every other set was concealed. "Base" is from
HK-FAAN-TABLE.

#### Example 1: The plainest valid win {#HK-EX-01}

**Situation**: South wins on a discard from West. Uses: HK-FAAN-ALL-CHOWS, HK-FAAN-CONCEALED, HK-FAAN-NO-BONUS, HK-PAY-DISCARD.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Bamboo; Chow 6-7-8 Dots; Chow 2-3-4 Dots; Pair of 5 Bamboo. Bonus tiles: none.

| Pattern               | Faan  | Rule              |
| --------------------- | ----- | ----------------- |
| All Chows             | 1     | HK-FAAN-ALL-CHOWS |
| Concealed hand        | 1     | HK-FAAN-CONCEALED |
| No Flowers or Seasons | 1     | HK-FAAN-NO-BONUS  |
| **Total**             | **3** |                   |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- West pays South 16 (HK-PAY-DISCARD)
- East pays South 8 (HK-PAY-DISCARD)
- North pays South 8 (HK-PAY-DISCARD)
- Net: East -8, South +32, West -16, North -8.

#### Example 2: Complete, but not a win {#HK-EX-02}

**Situation**: South could complete the hand on a discard from West. Uses: HK-WIN-MINIMUM-FAAN, HK-FAAN-ALL-CHOWS.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Bamboo; Chow 6-7-8 Dots (exposed); Chow 2-3-4 Dots; Pair of 5 Bamboo. Bonus tiles: Flower 3.

| Pattern   | Faan  | Rule              |
| --------- | ----- | ----------------- |
| All Chows | 1     | HK-FAAN-ALL-CHOWS |
| **Total** | **1** |                   |

**Total**: **1 faan**: below the minimum of 3, so South may not declare a win. The exposed Chow
loses the concealed faan, and Flower 3 is not South's own. Play goes on.

#### Example 3: Self-drawn with your own Flower {#HK-EX-03}

**Situation**: West wins by drawing the 9 Characters. Uses: HK-FAAN-SELF-DRAWN, HK-FAAN-ALL-CHOWS, HK-FAAN-OWN-FLOWER, HK-PAY-SELF-DRAW.

**Hand**: Chow 1-2-3 Characters (exposed); Chow 3-4-5 Bamboo; Chow 7-8-9 Dots; Chow 2-3-4 Dots; Pair of 9 Characters. Bonus tiles: Flower 3.

| Pattern    | Faan  | Rule               |
| ---------- | ----- | ------------------ |
| Self-drawn | 1     | HK-FAAN-SELF-DRAWN |
| All Chows  | 1     | HK-FAAN-ALL-CHOWS  |
| Own Flower | 1     | HK-FAAN-OWN-FLOWER |
| **Total**  | **3** |                    |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- East pays West 16 (HK-PAY-SELF-DRAW)
- South pays West 16 (HK-PAY-SELF-DRAW)
- North pays West 16 (HK-PAY-SELF-DRAW)
- Net: East -16, South -16, West +48, North -16.

#### Example 4: A Dragon Pung, concealed and self-drawn {#HK-EX-04}

**Situation**: North wins by drawing the 1 Characters. Uses: HK-FAAN-DRAGON, HK-FAAN-SELF-DRAWN, HK-FAAN-CONCEALED, HK-PAY-SELF-DRAW.

**Hand**: Pung of Red Dragons; Chow 2-3-4 Bamboo; Chow 5-6-7 Bamboo; Pung of 8 Dots; Pair of 1 Characters. Bonus tiles: Season 1.

| Pattern             | Faan  | Rule               |
| ------------------- | ----- | ------------------ |
| Pung of Red Dragons | 1     | HK-FAAN-DRAGON     |
| Self-drawn          | 1     | HK-FAAN-SELF-DRAWN |
| Concealed hand      | 1     | HK-FAAN-CONCEALED  |
| **Total**           | **3** |                    |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- East pays North 16 (HK-PAY-SELF-DRAW)
- South pays North 16 (HK-PAY-SELF-DRAW)
- West pays North 16 (HK-PAY-SELF-DRAW)
- Net: East -16, South -16, West -16, North +48.

#### Example 5: The dealer's double wind {#HK-EX-05}

**Situation**: East (the dealer) wins on a discard from South. Uses: HK-FAAN-SEAT-WIND, HK-FAAN-PREVAILING-WIND, HK-FAAN-OWN-FLOWER, HK-PAY-DISCARD.

**Hand**: Pung of East Winds (exposed); Chow 1-2-3 Dots; Chow 4-5-6 Dots; Chow 7-8-9 Characters; Pair of 2 Bamboo. Bonus tiles: Flower 1.

| Pattern                     | Faan  | Rule                    |
| --------------------------- | ----- | ----------------------- |
| Pung of the seat wind       | 1     | HK-FAAN-SEAT-WIND       |
| Pung of the prevailing wind | 1     | HK-FAAN-PREVAILING-WIND |
| Own Flower                  | 1     | HK-FAAN-OWN-FLOWER      |
| **Total**                   | **3** |                         |

**Total**: **3 faan**. **Base**: **8**. The dealer is paid like anyone else.

**Payment**:

- South pays East 16 (HK-PAY-DISCARD)
- West pays East 8 (HK-PAY-DISCARD)
- North pays East 8 (HK-PAY-DISCARD)
- Net: East +32, South -16, West -8, North -8.

#### Example 6: All Pungs {#HK-EX-06}

**Situation**: South wins on a discard from North. Uses: HK-FAAN-ALL-PUNGS, HK-PAY-DISCARD.

**Hand**: Pung of 2 Characters (exposed); Pung of 5 Bamboo (exposed); Pung of 7 Dots; Pung of 9 Bamboo; Pair of 3 Dots. Bonus tiles: Flower 1, Season 4.

| Pattern   | Faan  | Rule              |
| --------- | ----- | ----------------- |
| All Pungs | 3     | HK-FAAN-ALL-PUNGS |
| **Total** | **3** |                   |

**Total**: **3 faan**. **Base**: **8**. Neither bonus tile is South's own.

**Payment**:

- North pays South 16 (HK-PAY-DISCARD)
- East pays South 8 (HK-PAY-DISCARD)
- West pays South 8 (HK-PAY-DISCARD)
- Net: East -8, South +32, West -8, North -16.

#### Example 7: Mixed one suit {#HK-EX-07}

**Situation**: West wins on a discard from East. Uses: HK-FAAN-MIXED-ONE-SUIT, HK-PAY-DISCARD.

**Hand**: Chow 1-2-3 Bamboo (exposed); Chow 6-7-8 Bamboo; Pung of North Winds (exposed); Pung of 9 Bamboo; Pair of Green Dragons. Bonus tiles: Flower 2.

| Pattern        | Faan  | Rule                   |
| -------------- | ----- | ---------------------- |
| Mixed one suit | 3     | HK-FAAN-MIXED-ONE-SUIT |
| **Total**      | **3** |                        |

**Total**: **3 faan**. **Base**: **8**. North is neither West's seat wind nor the prevailing wind,
and a pair of Dragons earns nothing.

**Payment**:

- East pays West 16 (HK-PAY-DISCARD)
- South pays West 8 (HK-PAY-DISCARD)
- North pays West 8 (HK-PAY-DISCARD)
- Net: East -16, South -8, West +32, North -8.

#### Example 8: Patterns stack {#HK-EX-08}

**Situation**: North wins on a discard from South. Uses: HK-FAAN-ALL-PUNGS, HK-FAAN-MIXED-ONE-SUIT, HK-FAAN-DRAGON, HK-FAAN-OWN-SEASON, HK-FAAN-COUNTING.

**Hand**: Pung of 3 Dots (exposed); Pung of 6 Dots (exposed); Pung of White Dragons (exposed); Pung of 8 Dots; Pair of South Winds. Bonus tiles: Season 4.

| Pattern               | Faan  | Rule                   |
| --------------------- | ----- | ---------------------- |
| All Pungs             | 3     | HK-FAAN-ALL-PUNGS      |
| Mixed one suit        | 3     | HK-FAAN-MIXED-ONE-SUIT |
| Pung of White Dragons | 1     | HK-FAAN-DRAGON         |
| Own Season            | 1     | HK-FAAN-OWN-SEASON     |
| **Total**             | **8** |                        |

**Total**: **8 faan**. **Base**: **64**.

**Payment**:

- South pays North 128 (HK-PAY-DISCARD)
- East pays North 64 (HK-PAY-DISCARD)
- West pays North 64 (HK-PAY-DISCARD)
- Net: East -64, South -128, West -64, North +256.

#### Example 9: Pure one suit {#HK-EX-09}

**Situation**: East wins by drawing the 5 Characters. Uses: HK-FAAN-PURE-ONE-SUIT, HK-FAAN-SELF-DRAWN, HK-FAAN-NO-BONUS, HK-PAY-SELF-DRAW.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Characters; Chow 7-8-9 Characters (exposed); Pung of 2 Characters; Pair of 5 Characters. Bonus tiles: none.

| Pattern               | Faan  | Rule                  |
| --------------------- | ----- | --------------------- |
| Pure one suit         | 7     | HK-FAAN-PURE-ONE-SUIT |
| Self-drawn            | 1     | HK-FAAN-SELF-DRAWN    |
| No Flowers or Seasons | 1     | HK-FAAN-NO-BONUS      |
| **Total**             | **9** |                       |

**Total**: **9 faan**. **Base**: **96**.

**Payment**:

- South pays East 192 (HK-PAY-SELF-DRAW)
- West pays East 192 (HK-PAY-SELF-DRAW)
- North pays East 192 (HK-PAY-SELF-DRAW)
- Net: East +576, South -192, West -192, North -192.

#### Example 10: Exactly the limit {#HK-EX-10}

**Situation**: South wins on a discard from West. Uses: HK-FAAN-PURE-ONE-SUIT, HK-FAAN-ALL-CHOWS, HK-FAAN-CONCEALED, HK-FAAN-NO-BONUS.

**Hand**: Chow 1-2-3 Dots; Chow 3-4-5 Dots; Chow 5-6-7 Dots; Chow 7-8-9 Dots; Pair of 9 Dots. Bonus tiles: none.

| Pattern               | Faan   | Rule                  |
| --------------------- | ------ | --------------------- |
| Pure one suit         | 7      | HK-FAAN-PURE-ONE-SUIT |
| All Chows             | 1      | HK-FAAN-ALL-CHOWS     |
| Concealed hand        | 1      | HK-FAAN-CONCEALED     |
| No Flowers or Seasons | 1      | HK-FAAN-NO-BONUS      |
| **Total**             | **10** |                       |

**Total**: **10 faan** (not capped). **Base**: **128**.

**Payment**:

- West pays South 256 (HK-PAY-DISCARD)
- East pays South 128 (HK-PAY-DISCARD)
- North pays South 128 (HK-PAY-DISCARD)
- Net: East -128, South +512, West -256, North -128.

#### Example 11: Capped at the limit {#HK-EX-11}

**Situation**: West wins by drawing the 2 Bamboo. Uses: HK-LIMIT, HK-FAAN-PURE-ONE-SUIT, HK-FAAN-ALL-PUNGS, HK-FAAN-SELF-DRAWN, HK-FAAN-OWN-FLOWER.

**Hand**: Pung of 1 Bamboo (exposed); Pung of 4 Bamboo; Pung of 6 Bamboo; Pung of 8 Bamboo; Pair of 2 Bamboo. Bonus tiles: Flower 3.

| Pattern       | Faan   | Rule                  |
| ------------- | ------ | --------------------- |
| Pure one suit | 7      | HK-FAAN-PURE-ONE-SUIT |
| All Pungs     | 3      | HK-FAAN-ALL-PUNGS     |
| Self-drawn    | 1      | HK-FAAN-SELF-DRAWN    |
| Own Flower    | 1      | HK-FAAN-OWN-FLOWER    |
| **Total**     | **12** |                       |

**Total**: 12 faan, **capped at 10 faan**. **Base**: **128**.

**Payment**:

- East pays West 256 (HK-PAY-SELF-DRAW)
- South pays West 256 (HK-PAY-SELF-DRAW)
- North pays West 256 (HK-PAY-SELF-DRAW)
- Net: East -256, South -256, West +768, North -256.

#### Example 12: Small three Dragons {#HK-EX-12}

**Situation**: South wins on a discard from East. Uses: HK-FAAN-SMALL-DRAGONS, HK-FAAN-MIXED-ONE-SUIT, HK-FAAN-OWN-SEASON.

**Hand**: Pung of Red Dragons (exposed); Pung of Green Dragons; Pair of White Dragons; Chow 2-3-4 Characters; Chow 6-7-8 Characters. Bonus tiles: Season 2.

| Pattern             | Faan  | Rule                   |
| ------------------- | ----- | ---------------------- |
| Small three Dragons | 5     | HK-FAAN-SMALL-DRAGONS  |
| Mixed one suit      | 3     | HK-FAAN-MIXED-ONE-SUIT |
| Own Season          | 1     | HK-FAAN-OWN-SEASON     |
| **Total**           | **9** |                        |

**Total**: **9 faan**. **Base**: **96**. The two Dragon Pungs are included in the 5.

**Payment**:

- East pays South 192 (HK-PAY-DISCARD)
- West pays South 96 (HK-PAY-DISCARD)
- North pays South 96 (HK-PAY-DISCARD)
- Net: East -192, South +384, West -96, North -96.

#### Example 13: Great three Dragons {#HK-EX-13}

**Situation**: North wins by drawing the 7 Bamboo. Uses: HK-FAAN-GREAT-DRAGONS, HK-FAAN-SELF-DRAWN.

**Hand**: Pung of Red Dragons (exposed); Pung of Green Dragons (exposed); Pung of White Dragons; Chow 3-4-5 Dots; Pair of 7 Bamboo. Bonus tiles: Flower 1.

| Pattern             | Faan  | Rule                  |
| ------------------- | ----- | --------------------- |
| Great three Dragons | 8     | HK-FAAN-GREAT-DRAGONS |
| Self-drawn          | 1     | HK-FAAN-SELF-DRAWN    |
| **Total**           | **9** |                       |

**Total**: **9 faan**. **Base**: **96**.

**Payment**:

- East pays North 192 (HK-PAY-SELF-DRAW)
- South pays North 192 (HK-PAY-SELF-DRAW)
- West pays North 192 (HK-PAY-SELF-DRAW)
- Net: East -192, South -192, West -192, North +576.

#### Example 14: Small four Winds {#HK-EX-14}

**Situation**: East wins on a discard from West. Uses: HK-FAAN-SMALL-WINDS, HK-FAAN-SEAT-WIND, HK-FAAN-PREVAILING-WIND.

**Hand**: Pung of East Winds (exposed); Pung of South Winds (exposed); Pung of North Winds; Pair of West Winds; Chow 4-5-6 Bamboo. Bonus tiles: Flower 3.

| Pattern                     | Faan  | Rule                    |
| --------------------------- | ----- | ----------------------- |
| Small four Winds            | 6     | HK-FAAN-SMALL-WINDS     |
| Pung of the seat wind       | 1     | HK-FAAN-SEAT-WIND       |
| Pung of the prevailing wind | 1     | HK-FAAN-PREVAILING-WIND |
| **Total**                   | **8** |                         |

**Total**: **8 faan**. **Base**: **64**. Mixed one suit is included in the 6.

**Payment**:

- West pays East 128 (HK-PAY-DISCARD)
- South pays East 64 (HK-PAY-DISCARD)
- North pays East 64 (HK-PAY-DISCARD)
- Net: East +256, South -64, West -128, North -64.

#### Example 15: Mixed terminals and honors {#HK-EX-15}

**Situation**: West wins on a discard from North. Uses: HK-FAAN-MIXED-ORPHANS, HK-FAAN-ALL-PUNGS, HK-FAAN-DRAGON.

**Hand**: Pung of 1 Characters (exposed); Pung of 9 Dots (exposed); Pung of Red Dragons; Pung of 9 Bamboo; Pair of South Winds. Bonus tiles: Flower 2.

| Pattern                    | Faan  | Rule                  |
| -------------------------- | ----- | --------------------- |
| Mixed terminals and honors | 1     | HK-FAAN-MIXED-ORPHANS |
| All Pungs                  | 3     | HK-FAAN-ALL-PUNGS     |
| Pung of Red Dragons        | 1     | HK-FAAN-DRAGON        |
| **Total**                  | **5** |                       |

**Total**: **5 faan**. **Base**: **24**.

**Payment**:

- North pays West 48 (HK-PAY-DISCARD)
- East pays West 24 (HK-PAY-DISCARD)
- South pays West 24 (HK-PAY-DISCARD)
- Net: East -24, South -24, West +96, North -48.

#### Example 16: The last tile of the wall {#HK-EX-16}

**Situation**: South wins by drawing the last tile of the live wall, the 4 Bamboo. Uses: HK-FAAN-LAST-TILE, HK-FAAN-SELF-DRAWN, HK-FAAN-OWN-FLOWER.

**Hand**: Chow 2-3-4 Characters (exposed); Chow 5-6-7 Bamboo; Chow 1-2-3 Dots; Pung of 8 Dots; Pair of 4 Bamboo. Bonus tiles: Flower 2.

| Pattern                  | Faan  | Rule               |
| ------------------------ | ----- | ------------------ |
| Winning on the last tile | 1     | HK-FAAN-LAST-TILE  |
| Self-drawn               | 1     | HK-FAAN-SELF-DRAWN |
| Own Flower               | 1     | HK-FAAN-OWN-FLOWER |
| **Total**                | **3** |                    |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- East pays South 16 (HK-PAY-SELF-DRAW)
- West pays South 16 (HK-PAY-SELF-DRAW)
- North pays South 16 (HK-PAY-SELF-DRAW)
- Net: East -16, South +48, West -16, North -16.

#### Example 17: The last discard {#HK-EX-17}

**Situation**: West draws the last tile of the live wall and discards the 9 Dots; North wins on it. Uses: HK-FAAN-LAST-TILE, HK-FAAN-DRAGON, HK-FAAN-OWN-FLOWER.

**Hand**: Pung of Green Dragons (exposed); Chow 3-4-5 Characters; Chow 6-7-8 Characters; Chow 1-2-3 Bamboo; Pair of 9 Dots. Bonus tiles: Flower 4.

| Pattern                  | Faan  | Rule               |
| ------------------------ | ----- | ------------------ |
| Winning on the last tile | 1     | HK-FAAN-LAST-TILE  |
| Pung of Green Dragons    | 1     | HK-FAAN-DRAGON     |
| Own Flower               | 1     | HK-FAAN-OWN-FLOWER |
| **Total**                | **3** |                    |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- West pays North 16 (HK-PAY-DISCARD)
- East pays North 8 (HK-PAY-DISCARD)
- South pays North 8 (HK-PAY-DISCARD)
- Net: East -8, South -8, West -16, North +32.

#### Example 18: Winning on a replacement tile {#HK-EX-18}

**Situation**: East declares a concealed Kong of 5 Dots, draws the replacement 2 Characters and wins. Uses: HK-FAAN-KONG-REPLACEMENT, HK-FAAN-DRAGON, HK-KONG-REPLACEMENT.

**Hand**: Kong of 5 Dots (concealed); Chow 1-2-3 Bamboo; Chow 6-7-8 Bamboo; Pung of Red Dragons (exposed); Pair of 2 Characters. Bonus tiles: Season 3.

| Pattern                       | Faan  | Rule                     |
| ----------------------------- | ----- | ------------------------ |
| Winning on a replacement tile | 2     | HK-FAAN-KONG-REPLACEMENT |
| Pung of Red Dragons           | 1     | HK-FAAN-DRAGON           |
| **Total**                     | **3** |                          |

**Total**: **3 faan**. **Base**: **8**. Self-drawn is included in the 2.

**Payment**:

- South pays East 16 (HK-PAY-SELF-DRAW)
- West pays East 16 (HK-PAY-SELF-DRAW)
- North pays East 16 (HK-PAY-SELF-DRAW)
- Net: East +48, South -16, West -16, North -16.

#### Example 19: Robbing the Kong {#HK-EX-19}

**Situation**: South adds the 5 Bamboo to an exposed Pung of 5 Bamboo; West robs it to win. Uses: HK-FAAN-ROBBING-KONG, HK-FAAN-SEAT-WIND, HK-FAAN-NO-BONUS, HK-PAY-ROBBING-KONG.

**Hand**: Chow 4-5-6 Bamboo; Chow 1-2-3 Characters (exposed); Pung of West Winds (exposed); Chow 7-8-9 Dots; Pair of 3 Dots. Bonus tiles: none.

| Pattern               | Faan  | Rule                 |
| --------------------- | ----- | -------------------- |
| Robbing the Kong      | 1     | HK-FAAN-ROBBING-KONG |
| Pung of the seat wind | 1     | HK-FAAN-SEAT-WIND    |
| No Flowers or Seasons | 1     | HK-FAAN-NO-BONUS     |
| **Total**             | **3** |                      |

**Total**: **3 faan**. **Base**: **8**.

**Payment**:

- South pays West 16 (HK-PAY-ROBBING-KONG)
- East pays West 8 (HK-PAY-ROBBING-KONG)
- North pays West 8 (HK-PAY-ROBBING-KONG)
- Net: East -8, South -16, West +32, North -8.

#### Example 20: Concealed, self-drawn, all Chows, no flowers {#HK-EX-20}

**Situation**: North wins by drawing the 9 Bamboo. Uses: HK-FAAN-SELF-DRAWN, HK-FAAN-CONCEALED, HK-FAAN-ALL-CHOWS, HK-FAAN-NO-BONUS.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Characters; Chow 2-3-4 Bamboo; Chow 6-7-8 Dots; Pair of 9 Bamboo. Bonus tiles: none.

| Pattern               | Faan  | Rule               |
| --------------------- | ----- | ------------------ |
| Self-drawn            | 1     | HK-FAAN-SELF-DRAWN |
| Concealed hand        | 1     | HK-FAAN-CONCEALED  |
| All Chows             | 1     | HK-FAAN-ALL-CHOWS  |
| No Flowers or Seasons | 1     | HK-FAAN-NO-BONUS   |
| **Total**             | **4** |                    |

**Total**: **4 faan**. **Base**: **16**.

**Payment**:

- East pays North 32 (HK-PAY-SELF-DRAW)
- South pays North 32 (HK-PAY-SELF-DRAW)
- West pays North 32 (HK-PAY-SELF-DRAW)
- Net: East -32, South -32, West -32, North +96.

#### Example 21: All four Flowers {#HK-EX-21}

**Situation**: South wins on a discard from East. Uses: HK-FAAN-ALL-FLOWERS, HK-FAAN-OWN-SEASON.

**Hand**: Chow 1-2-3 Dots (exposed); Pung of 6 Characters (exposed); Chow 4-5-6 Bamboo; Chow 7-8-9 Bamboo; Pair of East Winds. Bonus tiles: Flower 1, Flower 2, Flower 3, Flower 4, Season 2.

| Pattern          | Faan  | Rule                |
| ---------------- | ----- | ------------------- |
| All four Flowers | 2     | HK-FAAN-ALL-FLOWERS |
| Own Season       | 1     | HK-FAAN-OWN-SEASON  |
| **Total**        | **3** |                     |

**Total**: **3 faan**. **Base**: **8**. Flower 2, South's own, is included in the 2.

**Payment**:

- East pays South 16 (HK-PAY-DISCARD)
- West pays South 8 (HK-PAY-DISCARD)
- North pays South 8 (HK-PAY-DISCARD)
- Net: East -16, South +32, West -8, North -8.

#### Example 22: The best reading {#HK-EX-22}

**Situation**: West wins on the 3 Dots discarded by South. The concealed 1-1-1, 2-2-2, 3-3-3 of Dots can be read as three Pungs or as three Chows of 1-2-3. Uses: HK-FAAN-COUNTING, HK-FAAN-ALL-PUNGS, HK-FAAN-OWN-FLOWER.

**Hand**: Pung of 1 Dots; Pung of 2 Dots; Pung of 3 Dots; Pung of 7 Characters (exposed); Pair of 5 Bamboo. Bonus tiles: Flower 3.

| Pattern    | Faan  | Rule               |
| ---------- | ----- | ------------------ |
| All Pungs  | 3     | HK-FAAN-ALL-PUNGS  |
| Own Flower | 1     | HK-FAAN-OWN-FLOWER |
| **Total**  | **4** |                    |

**Total**: **4 faan**. **Base**: **16**. Read as three Chows, the hand would earn only the Own
Flower (1 faan) and could not be won.

**Payment**:

- South pays West 32 (HK-PAY-DISCARD)
- East pays West 16 (HK-PAY-DISCARD)
- North pays West 16 (HK-PAY-DISCARD)
- Net: East -16, South -32, West +64, North -16.

#### Example 23: The head bump {#HK-EX-23}

**Situation**: South discards the 8 Characters. West and North both claim it to win; West is next in turn after South, so only West wins. Uses: HK-CLAIM-MULTIPLE-WIN, HK-FAAN-SEAT-WIND, HK-FAAN-DRAGON, HK-FAAN-NO-BONUS.

**Hand**: Pung of West Winds (exposed); Pung of Green Dragons (exposed); Chow 2-3-4 Bamboo; Chow 5-6-7 Bamboo; Pair of 8 Characters. Bonus tiles: none.

| Pattern               | Faan  | Rule              |
| --------------------- | ----- | ----------------- |
| Pung of the seat wind | 1     | HK-FAAN-SEAT-WIND |
| Pung of Green Dragons | 1     | HK-FAAN-DRAGON    |
| No Flowers or Seasons | 1     | HK-FAAN-NO-BONUS  |
| **Total**             | **3** |                   |

**Total**: **3 faan**. **Base**: **8**. North's claim fails and North pays as a non-discarder.

**Payment**:

- South pays West 16 (HK-PAY-DISCARD)
- East pays West 8 (HK-PAY-DISCARD)
- North pays West 8 (HK-PAY-DISCARD)
- Net: East -8, South -16, West +32, North -8.

#### Example 24: Thirteen Orphans {#HK-EX-24}

**Situation**: North wins on the Red Dragon discarded by East. Uses: HK-LIMIT-THIRTEEN-ORPHANS, HK-LIMIT.

**Hand**: 1 and 9 of Characters, Bamboo and Dots; East, South, West and North Winds; Red, Green and White Dragons; and a second Red Dragon. Bonus tiles: Flower 4.

| Pattern          | Faan   | Rule                      |
| ---------------- | ------ | ------------------------- |
| Thirteen Orphans | 10     | HK-LIMIT-THIRTEEN-ORPHANS |
| **Total**        | **10** |                           |

**Total**: **10 faan** (a limit hand: the Own Flower is not added). **Base**: **128**.

**Payment**:

- East pays North 256 (HK-PAY-DISCARD)
- South pays North 128 (HK-PAY-DISCARD)
- West pays North 128 (HK-PAY-DISCARD)
- Net: East -256, South -128, West -128, North +512.

#### Example 25: Great four Winds {#HK-EX-25}

**Situation**: South wins by drawing the 5 Dots. Uses: HK-LIMIT-GREAT-WINDS, HK-LIMIT.

**Hand**: Pung of East Winds (exposed); Pung of South Winds; Pung of West Winds (exposed); Pung of North Winds; Pair of 5 Dots. Bonus tiles: none.

| Pattern          | Faan   | Rule                 |
| ---------------- | ------ | -------------------- |
| Great four Winds | 10     | HK-LIMIT-GREAT-WINDS |
| **Total**        | **10** |                      |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- East pays South 256 (HK-PAY-SELF-DRAW)
- West pays South 256 (HK-PAY-SELF-DRAW)
- North pays South 256 (HK-PAY-SELF-DRAW)
- Net: East -256, South +768, West -256, North -256.

#### Example 26: All honors {#HK-EX-26}

**Situation**: East wins on a discard from West. Uses: HK-LIMIT-ALL-HONOURS, HK-LIMIT.

**Hand**: Pung of Red Dragons; Pung of Green Dragons (exposed); Pung of South Winds; Pung of North Winds; Pair of White Dragons. Bonus tiles: Season 1.

| Pattern    | Faan   | Rule                 |
| ---------- | ------ | -------------------- |
| All honors | 10     | HK-LIMIT-ALL-HONOURS |
| **Total**  | **10** |                      |

**Total**: **10 faan** (a limit hand: Small three Dragons and the Own Season are not added).
**Base**: **128**.

**Payment**:

- West pays East 256 (HK-PAY-DISCARD)
- South pays East 128 (HK-PAY-DISCARD)
- North pays East 128 (HK-PAY-DISCARD)
- Net: East +512, South -128, West -256, North -128.

#### Example 27: Nine Gates {#HK-EX-27}

**Situation**: West wins by drawing a fourth Bamboo tile, the 5 Bamboo, to a concealed 1-1-1-2-3-4-5-6-7-8-9-9-9 of Bamboo. Uses: HK-LIMIT-NINE-GATES, HK-LIMIT.

**Hand**: 1-1-1, 2, 3, 4, 5, 5, 6, 7, 8, 9-9-9 of Bamboo, all concealed. Bonus tiles: none.

| Pattern    | Faan   | Rule                |
| ---------- | ------ | ------------------- |
| Nine Gates | 10     | HK-LIMIT-NINE-GATES |
| **Total**  | **10** |                     |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- East pays West 256 (HK-PAY-SELF-DRAW)
- South pays West 256 (HK-PAY-SELF-DRAW)
- North pays West 256 (HK-PAY-SELF-DRAW)
- Net: East -256, South -256, West +768, North -256.

#### Example 28: Four concealed Pungs {#HK-EX-28}

**Situation**: South wins by drawing the 4 Bamboo. Uses: HK-LIMIT-FOUR-CONCEALED-PUNGS, HK-LIMIT.

**Hand**: Pung of 2 Characters; Pung of 6 Dots; Pung of 8 Bamboo; Pung of Red Dragons; Pair of 4 Bamboo, all concealed. Bonus tiles: Flower 1.

| Pattern              | Faan   | Rule                          |
| -------------------- | ------ | ----------------------------- |
| Four concealed Pungs | 10     | HK-LIMIT-FOUR-CONCEALED-PUNGS |
| **Total**            | **10** |                               |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- East pays South 256 (HK-PAY-SELF-DRAW)
- West pays South 256 (HK-PAY-SELF-DRAW)
- North pays South 256 (HK-PAY-SELF-DRAW)
- Net: East -256, South +768, West -256, North -256.

#### Example 29: Four Pungs, but the discard made one {#HK-EX-29}

**Situation**: North's concealed hand holds three Pungs and two pairs (7 Dots and 9 Dots). North wins on the 7 Dots discarded by West, which completes a Pung of 7 Dots. Uses: HK-LIMIT-FOUR-CONCEALED-PUNGS, HK-FAAN-ALL-PUNGS, HK-FAAN-DRAGON, HK-FAAN-CONCEALED.

**Hand**: Pung of 1 Characters; Pung of 4 Bamboo; Pung of 7 Dots; Pung of Green Dragons; Pair of 9 Dots. Bonus tiles: Season 1.

| Pattern               | Faan  | Rule              |
| --------------------- | ----- | ----------------- |
| All Pungs             | 3     | HK-FAAN-ALL-PUNGS |
| Pung of Green Dragons | 1     | HK-FAAN-DRAGON    |
| Concealed hand        | 1     | HK-FAAN-CONCEALED |
| **Total**             | **5** |                   |

**Total**: **5 faan**. **Base**: **24**. Not Four concealed Pungs: the discard completed a Pung,
not the pair.

**Payment**:

- West pays North 48 (HK-PAY-DISCARD)
- East pays North 24 (HK-PAY-DISCARD)
- South pays North 24 (HK-PAY-DISCARD)
- Net: East -24, South -24, West -48, North +96.

#### Example 30: All terminals {#HK-EX-30}

**Situation**: East wins by drawing the 1 Bamboo. Uses: HK-LIMIT-ALL-TERMINALS, HK-LIMIT.

**Hand**: Pung of 1 Characters; Pung of 9 Characters (exposed); Pung of 1 Dots; Pung of 9 Bamboo; Pair of 1 Bamboo. Bonus tiles: none.

| Pattern       | Faan   | Rule                   |
| ------------- | ------ | ---------------------- |
| All terminals | 10     | HK-LIMIT-ALL-TERMINALS |
| **Total**     | **10** |                        |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- South pays East 256 (HK-PAY-SELF-DRAW)
- West pays East 256 (HK-PAY-SELF-DRAW)
- North pays East 256 (HK-PAY-SELF-DRAW)
- Net: East +768, South -256, West -256, North -256.

#### Example 31: All Kongs {#HK-EX-31}

**Situation**: West wins on the 3 Bamboo discarded by South. Uses: HK-LIMIT-ALL-KONGS, HK-LIMIT.

**Hand**: Kong of 2 Dots (exposed); Kong of 5 Characters (concealed); Kong of 8 Bamboo (exposed); Kong of Red Dragons (exposed); Pair of 3 Bamboo. Bonus tiles: none.

| Pattern   | Faan   | Rule               |
| --------- | ------ | ------------------ |
| All Kongs | 10     | HK-LIMIT-ALL-KONGS |
| **Total** | **10** |                    |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- South pays West 256 (HK-PAY-DISCARD)
- East pays West 128 (HK-PAY-DISCARD)
- North pays West 128 (HK-PAY-DISCARD)
- Net: East -128, South -256, West +512, North -128.

#### Example 32: Heavenly Hand {#HK-EX-32}

**Situation**: East's 14 dealt tiles are already a winning hand. Uses: HK-LIMIT-HEAVENLY, HK-LIMIT.

**Hand**: Chow 1-2-3 Characters; Chow 4-5-6 Characters; Pung of 7 Dots; Chow 2-3-4 Bamboo; Pair of 8 Bamboo. Bonus tiles: none.

| Pattern       | Faan   | Rule              |
| ------------- | ------ | ----------------- |
| Heavenly Hand | 10     | HK-LIMIT-HEAVENLY |
| **Total**     | **10** |                   |

**Total**: **10 faan** (a limit hand). **Base**: **128**. It pays as a self-drawn win.

**Payment**:

- South pays East 256 (HK-PAY-SELF-DRAW)
- West pays East 256 (HK-PAY-SELF-DRAW)
- North pays East 256 (HK-PAY-SELF-DRAW)
- Net: East +768, South -256, West -256, North -256.

#### Example 33: Earthly Hand {#HK-EX-33}

**Situation**: East's first discard is the Green Dragon, and South wins on it before anyone has claimed. Uses: HK-LIMIT-EARTHLY, HK-LIMIT.

**Hand**: Chow 1-2-3 Dots; Chow 4-5-6 Dots; Pung of 9 Characters; Chow 6-7-8 Bamboo; Pair of Green Dragons. Bonus tiles: none.

| Pattern      | Faan   | Rule             |
| ------------ | ------ | ---------------- |
| Earthly Hand | 10     | HK-LIMIT-EARTHLY |
| **Total**    | **10** |                  |

**Total**: **10 faan** (a limit hand). **Base**: **128**.

**Payment**:

- East pays South 256 (HK-PAY-DISCARD)
- West pays South 128 (HK-PAY-DISCARD)
- North pays South 128 (HK-PAY-DISCARD)
- Net: East -256, South +512, West -128, North -128.

#### Example 34: Below the minimum, self-drawn {#HK-EX-34}

**Situation**: South draws the 4 Bamboo, which completes the hand. Uses: HK-WIN-MINIMUM-FAAN, HK-FAAN-SELF-DRAWN.

**Hand**: Chow 2-3-4 Characters (exposed); Chow 5-6-7 Bamboo; Chow 1-2-3 Dots; Pung of 8 Dots; Pair of 4 Bamboo. Bonus tiles: Season 3.

| Pattern    | Faan  | Rule               |
| ---------- | ----- | ------------------ |
| Self-drawn | 1     | HK-FAAN-SELF-DRAWN |
| **Total**  | **1** |                    |

**Total**: **1 faan**: below the minimum of 3, so South may not declare a win, and must discard
instead. (The Pung means it is not All Chows; Season 3 is not South's own.)

#### Example 35: The dealer keeps the deal {#HK-EX-35}

**Situation**: East (the dealer) wins the first hand. Uses: HK-ROTATION.

East stays the dealer for the next hand. Every seat keeps its wind and the hand number goes up by
one.

#### Example 36: A drawn hand {#HK-EX-36}

**Situation**: The live wall runs out and nobody wins. Uses: HK-WALL-EXHAUSTED, HK-PAY-DRAWN-HAND, HK-ROTATION.

Nobody pays, and East keeps the deal (D12).

#### Example 37: The deal passes {#HK-EX-37}

**Situation**: South wins a hand dealt by East. Uses: HK-ROTATION.

The deal passes to South, who becomes East for the next hand; the old East becomes North. Once the
deal has gone all the way round and returns to the player who first dealt, the prevailing wind
moves from East to South.
`,r=e();function i(){return r.jsx(t,{markdown:n})}export{i as HongKongRulesPage};