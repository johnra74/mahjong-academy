# Spot check: Module 8, Scoring and Winning

Generated from the lesson content for the T187 review; the record is [../content-review.md](../content-review.md).
Read it against [the Rules Reference](../chinese-classical.md). This module relies on the section "Scoring, settlement and rotation" (CC-SCORE-CALCULATION to CC-SCORE-START) and the worked examples CC-EX-*.

An answer marked "from the rules engine" is computed by the engine, not written by hand: the content
lint (L-7) fails if an authored answer disagrees with it. Seats are East, South, West and North; a
tile list after "exposed" is a set already on the table. Note anything that reads wrongly or unclearly
in the "Owner spot-check" table of the review record.

## m8-l1-how-scoring-works: How scoring works

Objectives: Name the three steps of scoring: points, doubles, the limit; Explain why harder hands score more; Follow a score line by line

### Explanation

1. When someone wins, only the winning hand is scored in full. It is done in three steps, always in the same order.
2. First, add up the base points: 20 for going out, plus points for each Pung, Kong and valuable pair, plus points for bonus tiles. Chows score nothing.
3. Second, count the doubles. Each double multiplies the base points by 2, so two doubles multiply by 4 and three by 8. Doubles reward special features, like a Pung of Dragons.
4. Third, apply the limit: no hand can score more than 1,000. Hard hands with many doubles reach it quickly, so the limit keeps games friendly.
5. Why score at all? Harder hands are rarer, so they pay more. A quick hand of Chows pays little; a hand of Pungs of honours pays a lot. You choose how ambitious to be.

### Demonstration

1. South went out with a Pung of Red Dragons. Press "Next line" to work it out: 24 base points, one double, so 48.
2. A very hard hand: 46 base points and 5 doubles make 1,472, over the limit, so it scores 1,000.

### Exercise and knowledge check

- **exercise** (multipleChoice): In which order is a winning hand scored?
  - hint: The limit is the very last thing you check.
  - success: That order never changes.
  - [x] Base points, then doubles, then the limit → Right: add the points, multiply by 2 for each double, then cap at 1,000.
  - [ ] Doubles, then base points, then the limit → The doubles multiply the base points, so the points come first.
  - [ ] The limit, then base points, then doubles → The limit caps the finished score, so it comes last.
- **m8-l1-q1** (multipleChoice): How many points does going out (winning) earn before anything else?
  - hint: It is the same for every winning hand.
  - [x] 20 → Right: every winning hand starts with 20.
  - [ ] 10 → Going out is worth 20.
  - [ ] 0 → Going out is worth 20 points.
- **m8-l1-q2** (multipleChoice): A hand has 30 base points and 2 doubles. What does it score?
  - hint: Each double multiplies by 2.
  - [x] 120 → Right: 30 × 2 × 2 = 120.
  - [ ] 60 → That is one double. Two doubles multiply by 4.
  - [ ] 32 → Doubles multiply; they are not added.
- **m8-l1-q3** (multipleChoice): A hand works out at 1,600. What does it score?
  - hint: Is there a highest score?
  - [x] 1,000 → Right: the limit caps every score at 1,000.
  - [ ] 1,600 → No hand can score more than the limit, 1,000.
- **m8-l1-q4** (multipleChoice): How many points does a Chow add?
  - hint: Chows are the easiest sets to make.
  - [x] None → Right: a Chow scores 0 points.
  - [ ] 2 → Chows score 0; Pungs score points.
- **m8-l1-q5** (multipleChoice): Why do harder hands score more?
  - hint: Think about how often they happen.
  - [x] They are rarer, so they are rewarded → Right.
  - [ ] They use more tiles → Every winning hand uses 14 tiles (plus Kongs).

## m8-l2-points-for-sets: Points for sets

Objectives: Score going out, Pungs, Kongs and Chows; Tell what makes a set worth more: concealed, terminals and honours; Add the two small extras: self-draw and winning on the only tile

### Explanation

1. Every winning hand starts with 20 base points for going out. Then each set is scored. A chow scores 0.
2. An exposed pung of simples (2 to 8) scores 2. Terminals (1s and 9s) and honours are harder to collect, so an exposed Pung of them scores 4.
   - tray "Exposed simples: 2": Five of Bamboo, Five of Bamboo, Five of Bamboo
   - tray "Exposed terminals: 4": Nine of Dots, Nine of Dots, Nine of Dots
   - tray "Exposed honours: 4": Green Dragon, Green Dragon, Green Dragon
3. A concealed Pung, one you built yourself without claiming, scores double: 4 for simples, 8 for terminals and honours. A kong scores four times a Pung: 8, 16 or 32.
4. A Pung finished by the winning discard counts as exposed, because you claimed its last tile. Two small extras: 2 points for a self draw, and 2 for winning on the only tile that could complete your hand.

### Demonstration

1. An exposed Kong of 8 Characters (8) and a concealed Pung of North Wind (8): 20 + 8 + 8 = 36. The Chows add nothing.

### Exercise and knowledge check

- **exercise** (computeScore): How many base points does this hand score?
  - hand: Nine of Dots, Nine of Dots, Nine of Dots, Two of Characters, Three of Characters, Four of Characters, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Seven of Characters, Seven of Characters
  - exposed: Five of Bamboo, Five of Bamboo, Five of Bamboo
  - wins on: Four of Characters by discard; seat wind west, prevailing wind east
  - hint: Start with 20 for going out.
  - hint: The 5s of Bamboo are an exposed Pung of simples; the 9s of Dots are a concealed Pung of terminals.
  - **answer (from the rules engine)**: {basePoints:30}
- **m8-l2-q1** (computeScore): How many base points does this hand score?
  - hand: One of Characters, One of Characters, One of Characters, Two of Dots, Three of Dots, Four of Dots, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Nine of Bamboo
  - exposed: Green Dragon, Green Dragon, Green Dragon
  - wins on: Four of Dots by discard; seat wind north, prevailing wind east
  - hint: 20, plus the exposed honour Pung, plus the concealed Pung of 1s.
  - **answer (from the rules engine)**: {basePoints:32}
- **m8-l2-q2** (computeScore): How many base points does this hand score?
  - hand: Five of Characters, Five of Characters, Five of Characters, Seven of Dots, Eight of Dots, Nine of Dots, Two of Characters, Three of Characters, Four of Characters, West Wind, West Wind
  - exposed: One of Bamboo, Two of Bamboo, Three of Bamboo
  - wins on: Four of Characters by selfDraw; seat wind south, prevailing wind east
  - hint: Drawing the winning tile yourself adds 2.
  - hint: A pair of West is worth nothing to South.
  - **answer (from the rules engine)**: {basePoints:26}
- **m8-l2-q3** (multipleChoice): How many points is an exposed Pung of 5 Bamboo worth?
  - hint: 5 is a simple.
  - [x] 2 → Right: exposed simples score 2.
  - [ ] 4 → 4 is for exposed terminals and honours, or concealed simples.
  - [ ] 8 → 8 is a concealed Pung of terminals or honours.
- **m8-l2-q4** (multipleChoice): How many points is a concealed Pung of 9 Dots worth?
  - hint: 9 is a terminal, and concealed doubles the value.
  - [x] 8 → Right: 4 for terminals, doubled for concealed.
  - [ ] 4 → That is the exposed value. Concealed doubles it.
  - [ ] 2 → Terminals are worth more than simples.
- **m8-l2-q5** (multipleChoice): You claim a discard that completes a Pung and wins the hand. How is that Pung scored?
  - hint: You claimed its last tile.
  - [x] As exposed → Right: a claimed tile makes the set exposed.
  - [ ] As concealed → Its last tile was claimed, so it counts as exposed.

## m8-l3-pairs-and-bonus-tiles: Valuable pairs and bonus tiles

Objectives: Score pairs of Dragons and of your winds; Score Flowers and Seasons; Spot your own Flower and Season

### Explanation

1. Most pairs score nothing. A pair of Dragons scores 2. So does a pair of your seat wind, and a pair of the prevailing wind. If your seat wind is also the prevailing wind, the pair scores 4.
2. Every flower and season you collected scores 4 points, even though it is not part of a set.
3. Each seat has its own Flower and Season, numbered 1 to 4: East 1, South 2, West 3, North 4. Holding your own Flower earns a double; so does your own Season. Collecting all four Flowers, or all four Seasons, earns another.
   - tray "Flowers 1 to 4": Plum (Flower 1), Orchid (Flower 2), Chrysanthemum (Flower 3), Bamboo (Flower 4)
   - tray "Seasons 1 to 4": Spring (Season 1), Summer (Season 2), Autumn (Season 3), Winter (Season 4)

### Demonstration

1. West wins on a Red Dragon, the only tile that could finish the pair. Chrysanthemum is Flower 3, West’s own: a double. 32 × 2 = 64.

### Exercise and knowledge check

- **exercise** (computeScore): Score this hand.
  - hand: Three of Characters, Four of Characters, Five of Characters, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Two of Bamboo, Three of Bamboo, Four of Bamboo, South Wind, South Wind
  - exposed: Two of Dots, Two of Dots, Two of Dots
  - wins on: Four of Bamboo by discard; seat wind south, prevailing wind east
  - bonus tiles: Orchid (Flower 2), Winter (Season 4)
  - hint: South Wind is South’s seat wind.
  - hint: Orchid is Flower 2. Which seat is number 2?
  - hint: Two bonus tiles score 4 each.
  - **answer (from the rules engine)**: {basePoints:32,totalDoubles:1,finalScore:64}
- **m8-l3-q1** (multipleChoice): How many points does a pair of Red Dragons score?
  - hint: Dragons are always valuable.
  - [x] 2 → Right.
  - [ ] 0 → A pair of Dragons scores 2.
  - [ ] 4 → 4 is for a pair that is both your seat wind and the prevailing wind.
- **m8-l3-q2** (multipleChoice): You sit East and East is the prevailing wind. How much is a pair of East Wind worth?
  - hint: It counts once for each wind it matches.
  - [x] 4 → Right: 2 for your seat wind and 2 for the prevailing wind.
  - [ ] 2 → It matches both winds, so it scores 2 twice.
- **m8-l3-q3** (multipleChoice): Which Flower is North’s own?
  - hint: North is seat number 4.
  - [x] Bamboo (Flower 4) (Bamboo (Flower 4)) → Right.
  - [ ] Plum (Flower 1) (Plum (Flower 1)) → Plum is East’s.
  - [ ] Orchid (Flower 2) (Orchid (Flower 2)) → Orchid is South’s.
- **m8-l3-q4** (computeScore): What is the final score of this hand?
  - hand: Four of Characters, Five of Characters, Six of Characters, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, One of Characters, Two of Characters, Three of Characters, East Wind, East Wind
  - exposed: One of Dots, Two of Dots, Three of Dots
  - wins on: Six of Characters by discard; seat wind east, prevailing wind south
  - bonus tiles: Plum (Flower 1)
  - hint: East is your seat wind.
  - hint: Plum is Flower 1: whose is it?
  - **answer (from the rules engine)**: {finalScore:52}
- **m8-l3-q5** (computeScore): How many base points does this hand score?
  - hand: Four of Dots, Five of Dots, Six of Dots, Six of Characters, Seven of Characters, Eight of Characters, Five of Bamboo, Six of Bamboo, Seven of Bamboo, North Wind, North Wind
  - exposed: Three of Bamboo, Three of Bamboo, Three of Bamboo
  - wins on: Seven of Bamboo by discard; seat wind west, prevailing wind east
  - bonus tiles: Spring (Season 1), Summer (Season 2)
  - hint: North is not West’s wind, nor the prevailing wind.
  - hint: Each bonus tile scores 4.
  - **answer (from the rules engine)**: {basePoints:30}

## m8-l4-doubles: Doubles

Objectives: Recognise the common doubles; Count a hand’s doubles and multiply

### Explanation

1. Each double multiplies the base points by 2. Sets of honours earn them: a Pung or Kong of Dragons, of your seat wind, or of the prevailing wind. A Pung of a wind that is both earns two doubles.
2. Whole-hand doubles: all Pungs and no Chows (1); a fully concealed hand, with no set claimed before the winning tile (1); one suit plus honours (1); one suit only, no honours (3).
3. How you won can earn a double too: on the last tile of the wall, on a loose tile after a Kong, or by robbing a Kong (1 each). Bonus-tile doubles, from the last lesson, count as well.

### Demonstration

1. Three doubles: a Pung of White Dragons, a Pung of South (South’s seat wind) and all Pungs. 40 × 8 = 320.

### Exercise and knowledge check

- **exercise** (computeScore): Score this hand.
  - hand: One of Bamboo, Two of Bamboo, Three of Bamboo, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Five of Bamboo, Five of Bamboo
  - exposed: Red Dragon, Red Dragon, Red Dragon
  - wins on: Nine of Bamboo by discard; seat wind west, prevailing wind east
  - hint: Every numbered tile is Bamboo.
  - hint: The Pung of Red Dragons earns a double of its own.
  - **answer (from the rules engine)**: {totalDoubles:2,finalScore:96}
- **m8-l4-q1** (multipleChoice): What does one double do to the base points?
  - hint: Doubles multiply.
  - [x] Multiplies them by 2 → Right.
  - [ ] Adds 2 → A double multiplies by 2; it does not add.
- **m8-l4-q2** (multipleChoice): You sit East, and East is the prevailing wind. How many doubles is a Pung of East Wind?
  - hint: It matches two winds.
  - [x] 2 → Right: one for your seat wind, one for the prevailing wind.
  - [ ] 1 → It is both your seat wind and the prevailing wind: two doubles.
- **m8-l4-q3** (computeScore): How many doubles does this hand earn?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Characters, Five of Characters, Six of Characters, Seven of Dots, Eight of Dots, Nine of Dots, Two of Bamboo, Three of Bamboo, Four of Bamboo, Green Dragon, Green Dragon
  - wins on: Four of Bamboo by selfDraw; seat wind south, prevailing wind east
  - hint: Was any set claimed?
  - **answer (from the rules engine)**: {totalDoubles:1}
- **m8-l4-q4** (multipleChoice): How many doubles is a hand of one suit only, with no honours?
  - hint: It is the hardest of the whole-hand doubles.
  - [x] 3 → Right: ×8.
  - [ ] 1 → 1 is for one suit plus honours.
- **m8-l4-q5** (computeScore): North wins on the very last tile of the wall. What is the final score?
  - hand: Four of Dots, Five of Dots, Six of Dots, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Seven of Characters, Eight of Characters, Nine of Characters, One of Dots, One of Dots
  - exposed: One of Characters, Two of Characters, Three of Characters
  - wins on: Nine of Characters by discard; seat wind north, prevailing wind east
  - flags: {lastTile:true}
  - hint: The winning tile was the last tile of the wall.
  - **answer (from the rules engine)**: {finalScore:40}

## m8-l5-limit-hands: Limit hands

Objectives: Recognise the six limit hands; Explain how the limit caps every score

### Explanation

1. A few hands are so rare that they score the limit, 1,000, outright, with no counting. These are the limit hands.
2. Thirteen Orphans: one of each 1 and 9, each Wind and each Dragon, plus a second copy of any one of them. It is the only winning hand that is not four sets and a pair.
   - caption: Thirteen Orphans.
3. All Honours: every set and the pair are Winds and Dragons. Four Kongs: four Kongs and a pair. Nine Gates: a concealed 1-1-1-2-3-4-5-6-7-8-9-9-9 of one suit, plus any tile of that suit.
   - tray "All Honours": East Wind, East Wind, East Wind, South Wind, South Wind, South Wind, Red Dragon, Red Dragon, Red Dragon, Green Dragon, Green Dragon, Green Dragon, North Wind, North Wind
   - tray "Nine Gates": One of Bamboo, One of Bamboo, One of Bamboo, Two of Bamboo, Three of Bamboo, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Nine of Bamboo, Nine of Bamboo, Five of Bamboo
4. Two depend on luck at the start. Heavenly Hand: East wins with the dealt hand, before discarding. Earthly Hand: another player wins on East’s first discard. Any other hand that works out above 1,000 is simply capped at 1,000.

### Demonstration

1. Thirteen Orphans scores the limit, 1,000, without counting points.
2. Not a limit hand, but it works out at 1,472, so the limit caps it at 1,000 too.

### Exercise and knowledge check

- **exercise** (isHandComplete): Is this a winning hand?
  - hand: One of Characters, Nine of Characters, One of Bamboo, Nine of Bamboo, One of Dots, Nine of Dots, East Wind, South Wind, West Wind, North Wind, Red Dragon, Green Dragon, White Dragon, Red Dragon
  - hint: It is not four sets and a pair. Is it a limit hand?
  - hint: Check for every 1, 9, Wind and Dragon.
  - success: Thirteen Orphans: the limit, 1,000.
  - **answer (from the rules engine)**: true
- **m8-l5-q1** (isHandComplete): Is this hand complete?
  - hand: One of Characters, Nine of Characters, One of Bamboo, Nine of Bamboo, One of Dots, Nine of Dots, East Wind, South Wind, West Wind, North Wind, Red Dragon, Green Dragon, Two of Characters, Red Dragon
  - hint: Is every 1, 9, Wind and Dragon there?
  - **answer (from the rules engine)**: false
- **m8-l5-q2** (isHandComplete): Is this hand complete?
  - hand: East Wind, East Wind, East Wind, South Wind, South Wind, South Wind, Red Dragon, Red Dragon, Red Dragon, Green Dragon, Green Dragon, Green Dragon, North Wind, North Wind
  - hint: Look for four sets and a pair.
  - **answer (from the rules engine)**: true
- **m8-l5-q3** (multipleChoice): What does a limit hand score?
  - hint: No counting needed.
  - [x] 1,000 → Right: the limit.
  - [ ] 2,000 → The limit is 1,000.
- **m8-l5-q4** (multipleChoice): East wins with the 14 tiles dealt, before discarding anything. What is this called?
  - hint: It is a gift from heaven.
  - [x] Heavenly Hand → Right.
  - [ ] Earthly Hand → Earthly Hand is winning on East’s first discard.
- **m8-l5-q5** (multipleChoice): A hand works out at 40 × 2⁵ = 1,280. What does it score?
  - hint: Is there a cap?
  - [x] 1,000 → Right: every score is capped at the limit.
  - [ ] 1,280 → Scores above 1,000 are capped at 1,000.

## m8-l6-dealer-and-settlement: The dealer and paying up

Objectives: Work out who pays whom after a win; Double every payment to or from the dealer; Settle the losers’ hands with each other

### Explanation

1. Everyone starts with 2,000. When someone wins, each of the three other players pays the winner the winner’s score.
2. The dealer (East) plays for double: East pays double when losing and is paid double when winning. So if East wins, everyone pays East twice the score.
3. The losers then score their own hands, counting their sets, valuable pairs and bonus tiles, and the doubles for honour Pungs and bonus tiles (but no 20 for going out and no whole-hand doubles). Each pair of losers settles the difference: the lower score pays the higher. Payments with East are doubled here too.

### Demonstration

1. South (not the dealer) scores 48. East pays 96, double; West and North pay 48. Then the losers settle: West pays East 8, North pays East 16, North pays West 4.
2. The same hand won by East, the dealer: each player pays East 96.

### Exercise and knowledge check

- **exercise** (computeScore): East (the dealer) wins by self-draw. What is the score of the hand, before any payments?
  - hand: Two of Bamboo, Three of Bamboo, Four of Bamboo, Five of Dots, Six of Dots, Seven of Dots, Four of Characters, Five of Characters, Six of Characters, Red Dragon, Red Dragon
  - exposed: Nine of Characters, Nine of Characters, Nine of Characters
  - wins on: Six of Characters by selfDraw; seat wind east, prevailing wind east
  - hint: 20 + self-draw + the Pung + the pair.
  - hint: The hand has an exposed set, so no concealed double.
  - **answer (from the rules engine)**: {finalScore:28}
- **m8-l6-q1** (multipleChoice): East wins with a score of 28. How much does South pay East?
  - hint: Payments to the dealer are doubled.
  - [x] 56 → Right: 28 × 2.
  - [ ] 28 → East is the dealer, so it is doubled.
- **m8-l6-q2** (multipleChoice): South wins with a score of 40. How much does East pay South?
  - hint: East is a loser here.
  - [x] 80 → Right: the dealer pays double.
  - [ ] 40 → East is the dealer, so East pays double.
- **m8-l6-q3** (multipleChoice): South won. The losers West and North scored 12 and 4. What happens between them?
  - hint: The lower score pays the difference.
  - [x] North pays West 8 → Right: 12 − 4 = 8; neither is the dealer.
  - [ ] West pays North 8 → The lower score pays the higher.
  - [ ] Nothing → Losers settle the difference between their scores.
- **m8-l6-q4** (multipleChoice): South won. The losers East and West scored 10 and 6. What happens between them?
  - hint: One of them is the dealer.
  - [x] West pays East 8 → Right: the difference is 4, doubled because East is involved.
  - [ ] West pays East 4 → Payments with East are doubled.
- **m8-l6-q5** (computeScore): What is the final score of this hand?
  - hand: Two of Characters, Three of Characters, Four of Characters, Five of Bamboo, Six of Bamboo, Seven of Bamboo, Six of Dots, Seven of Dots, Eight of Dots, Five of Characters, Five of Characters
  - exposed: One of Dots, One of Dots, One of Dots
  - wins on: Eight of Dots by discard; seat wind north, prevailing wind east
  - hint: 20 for going out plus the exposed Pung of terminals.
  - **answer (from the rules engine)**: {finalScore:24}

## Test-out

- **m8-t-q1** (computeScore): How many base points does this hand score?
  - hand: One of Characters, One of Characters, One of Characters, Two of Dots, Three of Dots, Four of Dots, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Nine of Bamboo
  - exposed: Two of Bamboo, Two of Bamboo, Two of Bamboo
  - wins on: Four of Dots by discard; seat wind south, prevailing wind east
  - hint: A concealed Pung of 1s and an exposed Pung of 2s.
  - **answer (from the rules engine)**: {basePoints:30}
- **m8-t-q2** (computeScore): Score this hand.
  - hand: Two of Dots, Three of Dots, Four of Dots, Six of Characters, Seven of Characters, Eight of Characters, Three of Bamboo, Four of Bamboo, Five of Bamboo, Green Dragon, Green Dragon
  - exposed: East Wind, East Wind, East Wind
  - wins on: Five of Bamboo by discard; seat wind east, prevailing wind east
  - hint: East Wind is East’s seat wind and the prevailing wind.
  - **answer (from the rules engine)**: {totalDoubles:2,finalScore:104}
- **m8-t-q3** (computeScore): What is the final score of this hand?
  - hand: Four of Characters, Five of Characters, Six of Characters, One of Bamboo, Two of Bamboo, Three of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, Five of Dots, Five of Dots
  - exposed: Seven of Characters, Eight of Characters, Nine of Characters
  - wins on: Nine of Dots by discard; seat wind north, prevailing wind east
  - bonus tiles: Bamboo (Flower 4), Autumn (Season 3)
  - hint: Bamboo is Flower 4. Whose is it?
  - **answer (from the rules engine)**: {finalScore:56}
- **m8-t-q4** (isHandComplete): Is this hand complete?
  - hand: One of Characters, Nine of Characters, One of Bamboo, Nine of Bamboo, One of Dots, Nine of Dots, East Wind, South Wind, West Wind, North Wind, Red Dragon, Green Dragon, White Dragon, Red Dragon
  - hint: Is this a limit hand?
  - **answer (from the rules engine)**: true
- **m8-t-q5** (multipleChoice): What is the most any hand can score?
  - hint: The limit.
  - [x] 1,000 → Right.
  - [ ] 2,000 → 2,000 is what each player starts with. The limit is 1,000.
- **m8-t-q6** (multipleChoice): How many points is a concealed Kong of Red Dragons worth?
  - hint: A Kong is four times a Pung; concealed doubles.
  - [x] 32 → Right: 4 × 4 × 2.
  - [ ] 16 → That is an exposed Kong of honours.
  - [ ] 8 → That is a concealed Pung of honours.
- **m8-t-q7** (multipleChoice): How many doubles is a hand of one suit plus honours?
  - hint: One suit only is worth more.
  - [x] 1 → Right.
  - [ ] 3 → 3 is for one suit with no honours.
- **m8-t-q8** (multipleChoice): West wins with 64. How much does East pay West?
  - hint: East is the dealer.
  - [x] 128 → Right: doubled.
  - [ ] 64 → The dealer pays double.
- **m8-t-q9** (multipleChoice): Which of these scores points for a loser?
  - hint: Losers do not go out.
  - [x] A Pung of 9 Dots → Right: losers score their sets.
  - [ ] Going out → Only the winner scores 20 for going out.
- **m8-t-q10** (multipleChoice): How many points is a Flower worth?
  - hint: Every bonus tile is worth the same.
  - [x] 4 → Right.
  - [ ] 2 → Each Flower and Season scores 4.
