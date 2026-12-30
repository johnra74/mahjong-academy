# Spot check: Module 7, Beginner Strategy

Generated from the lesson content for the T187 review; the record is [../content-review.md](../content-review.md).
Read it against [the Rules Reference](../chinese-classical.md). This module is strategy advice rather than rules, so check the rule facts it relies on: CC-HAND-WAITS, CC-MELD-CHOW, CC-MELD-CHOW-NO-WRAP, CC-SCORE-PUNG, CC-DOUBLE-CONCEALED, CC-DOUBLE-DRAGON, CC-DOUBLE-SEAT-WIND, CC-DOUBLE-PREVAILING-WIND, CC-DOUBLE-ONE-SUIT.

An answer marked "from the rules engine" is computed by the engine, not written by hand: the content
lint (L-7) fails if an authored answer disagrees with it. Seats are East, South, West and North; a
tile list after "exposed" is a set already on the table. Note anything that reads wrongly or unclearly
in the "Owner spot-check" table of the review record.

## m7-l1-useful-combinations: Useful combinations

Objectives: Spot the three kinds of partial set in a hand; Explain why middle tiles are more flexible than 1s and 9s

### Explanation

1. Most of the time your hand is not ready yet. The tiles that matter most are the ones already working together. Two tiles that need just one more to become a set are a partial set.
2. There are three kinds. A pair (5-5) becomes a Pung with one more 5. Two in a row (4-5) becomes a Chow with a 3 or a 6: two kinds of tile help. A gap (4-6) needs exactly the 5 in the middle.
   - tray "A pair": Five of Dots, Five of Dots
   - tray "Two in a row": Four of Dots, Five of Dots
   - tray "A gap": Four of Dots, Six of Dots
3. Middle tiles are the most flexible. A 5 can be part of three different Chows: 3-4-5, 4-5-6 and 5-6-7. A 2 or an 8 fits two. A 1 or a 9 fits only one: 1-2-3 or 7-8-9. Honors fit none, because they never make a Chow.
   - tray "A 5 fits three Chows": Five of Bamboo
   - tray "A 9 fits one": Nine of Bamboo
4. The same goes for two in a row. 4-5 waits for a 3 or a 6, eight tiles in all. 1-2 can only use a 3, so just four tiles help it. When you must break something up, keep the shapes that more tiles can complete.

### Demonstration

1. A hand just after drawing. Which tiles are working together?
2. Two sets, three partial sets (two pairs and 7-8 of Dots), and two lone tiles.
3. Both lone tiles are weak, but the 1 of Bamboo is weaker: it fits one Chow, the 6 of Characters fits three.
4. So the 1 of Bamboo is the one to let go.

### Exercise and knowledge check

- **exercise** (chooseDiscard): You have just drawn. Which tile is the least useful? Select it and discard it.
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, East Wind, East Wind, South Wind, South Wind, Seven of Dots, Eight of Dots, One of Bamboo, Six of Characters
  - hint: Find the two tiles that are not part of a set or a partial set.
  - hint: Which of those two fits more Chows?
  - success: Right: the lone 1 can only ever be part of 1-2-3.
  - **answer (from the rules engine)**: [One of Bamboo]
- **m7-l1-q1** (multipleChoice): Which of these is a partial set?
  - hint: A partial set needs just one more tile.
  - [x] 3 and 4 of Bamboo (Three of Bamboo, Four of Bamboo) → Right: a 2 or a 5 of Bamboo makes it a Chow.
  - [ ] 3 of Bamboo and 4 of Dots (Three of Bamboo, Four of Dots) → Different suits can never make a Chow together.
  - [ ] East Wind and South Wind (East Wind, South Wind) → Winds never make a Chow, and they are not a pair.
- **m7-l1-q2** (multipleChoice): How many different Chows can a 5 be part of?
  - hint: List the runs of three that contain a 5.
  - [x] Three → Right: 3-4-5, 4-5-6 and 5-6-7.
  - [ ] One → That is true of a 1 or a 9. A 5 fits 3-4-5, 4-5-6 and 5-6-7.
  - [ ] Two → That is true of a 2 or an 8. A 5 fits three.
- **m7-l1-q3** (multipleChoice): Which partial set can be completed by more tiles?
  - hint: Count the kinds of tile that would finish each one.
  - [x] 4-5 of Dots (Four of Dots, Five of Dots) → Right: a 3 or a 6 completes it, eight tiles in all.
  - [ ] 1-2 of Dots (One of Dots, Two of Dots) → Only a 3 completes 1-2, so just four tiles help.
  - [ ] 4-6 of Dots (Four of Dots, Six of Dots) → A gap needs exactly the 5: four tiles.
- **m7-l1-q4** (chooseDiscard): Which tile would you discard?
  - hand: Two of Characters, Three of Characters, Four of Characters, Six of Bamboo, Seven of Bamboo, Eight of Bamboo, One of Dots, One of Dots, North Wind, North Wind, Four of Dots, Five of Dots, Nine of Characters, Two of Bamboo
  - hint: Two tiles are on their own.
  - hint: A 9 fits only one Chow; a 2 fits two.
  - **answer (from the rules engine)**: [Nine of Characters]
- **m7-l1-q5** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, East Wind, East Wind, Two of Bamboo, Two of Bamboo, Six of Characters
  - hint: Every tile but one is part of a set or a pair.
  - **answer (from the rules engine)**: [Six of Characters]

## m7-l2-what-to-keep: What to keep, what to let go

Objectives: Keep tiles that work together; Let go of lone honors first, then lone 1s and 9s, then other lone tiles; Say why one discard is better than another

### Explanation

1. Every turn you draw one tile and discard one. A good discard is the tile your hand needs least. Start by keeping everything that is part of a set or a partial set.
2. Among the lone tiles, let go of honors first. A lone Wind or Dragon can never join a Chow: it needs two more identical tiles to become a Pung. A pair of Dragons is a different story: keep it, because a Pung of Dragons scores extra.
   - tray "Let go first": North Wind
3. Next go the lone 1s and 9s. A 9 of Bamboo can only join a Chow as 7-8-9, while a 5 fits three different Chows. Keep the 2s to 8s longest.
   - tray "Next": Nine of Bamboo
   - tray "Keep longer": Five of Dots
4. This is a habit, not a law. The coach always tells you why for the hand in front of you, and sometimes the table changes the answer, as you will see in the next lessons.

### Demonstration

1. You have just drawn the 5 of Dots. Fourteen tiles: one must go.
2. Two sets, two pairs and 5-6 of Characters all work together. Two tiles are alone.
3. An isolated 9 of Bamboo can only join a Chow as 7-8-9, while your 5 of Dots fits three different Chows.
4. Discard the 9 of Bamboo and keep the more flexible 5.

### Exercise and knowledge check

- **exercise** (chooseDiscard): Which tile would you discard from this hand?
  - hand: One of Characters, Two of Characters, Three of Characters, Five of Characters, Six of Characters, Two of Bamboo, Three of Bamboo, Four of Bamboo, One of Dots, One of Dots, West Wind, West Wind, Nine of Bamboo, Five of Dots
  - hint: Two tiles are on their own.
  - hint: Which of them fits more Chows?
  - success: That is the habit: keep the flexible middle tile.
  - **answer (from the rules engine)**: [Nine of Bamboo]
- **m7-l2-q1** (chooseDiscard): Which tile would you discard?
  - hand: Two of Characters, Three of Characters, Four of Characters, Five of Bamboo, Six of Bamboo, Seven of Bamboo, Two of Dots, Two of Dots, Eight of Characters, Eight of Characters, One of Bamboo, North Wind, Six of Dots, Seven of Dots
  - hint: A lone honor or a lone 1: which goes first?
  - **answer (from the rules engine)**: [North Wind]
- **m7-l2-q2** (chooseDiscard): Which tile would you discard?
  - hand: Four of Characters, Five of Characters, Six of Characters, One of Bamboo, Two of Bamboo, Three of Bamboo, Eight of Dots, Eight of Dots, East Wind, East Wind, One of Characters, Six of Bamboo, Three of Dots, Four of Dots
  - hint: Two tiles are alone. One of them is a 1.
  - **answer (from the rules engine)**: [One of Characters]
- **m7-l2-q3** (chooseDiscard): Which tile would you discard?
  - hand: Three of Characters, Four of Characters, Five of Characters, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Two of Dots, Two of Dots, East Wind, East Wind, South Wind, Nine of Characters, Four of Bamboo, Six of Dots
  - hint: Four tiles are alone. Which kind goes first?
  - **answer (from the rules engine)**: [South Wind]
- **m7-l2-q4** (multipleChoice): Your hand has a lone North Wind, a lone 1 of Dots and a lone 6 of Bamboo. Which do you usually let go first?
  - hint: Which one can never join a Chow?
  - [x] The North Wind → Right: it can never join a Chow, and needs two more copies to become a Pung.
  - [ ] The 1 of Dots → A 1 is weak, but it can still join 1-2-3. The honor goes first.
  - [ ] The 6 of Bamboo → The 6 is the most flexible of the three: it fits three Chows.
- **m7-l2-q5** (multipleChoice): Why keep a pair of Red Dragons even though Dragons never make a Chow?
  - hint: Think about scoring.
  - [x] A Pung of Dragons scores extra → Right: and one more Red Dragon turns the pair into that Pung.
  - [ ] Dragons are always kept → A lone Dragon is usually one of the first tiles to go. A pair is different.
  - [ ] You may not discard Dragons → Any tile in your concealed hand may be discarded.

## m7-l3-dont-expose-too-early: Don’t expose your hand too early

Objectives: Name the costs of claiming a discard; Recognise when a claim is worth it; Pass when a claim would not bring you closer to winning

### Explanation

1. Claiming a discard feels like progress, but it has a price. The set you make becomes an exposed set: it lies face up for everyone to see, and you can never change it again.
2. Exposing also costs points. A concealed Pung scores twice as much as an exposed one, and a hand that wins without claiming any set before the winning tile has its whole score doubled. Other players can also see what you are collecting.
   - tray "Concealed: more points": Six of Bamboo, Six of Bamboo, Six of Bamboo
   - tray "Exposed: everyone sees it": Six of Bamboo, Six of Bamboo, Six of Bamboo
3. So claim when it really helps. A claim is worth it when it completes your hand, when it makes a Pung of Dragons or of your own or the prevailing wind (which scores extra), or when it brings your hand a step closer to ready.
4. Pass when it would not. If the tile only swaps one set for another, or breaks up a pair you need, you gain nothing and show your hand. Another copy of it may still come to you from the wall.

### Demonstration

1. Your hand. East, on your left, discards the 1 of Dots.
2. You could claim it for a Chow with your 2 and 3. But that only swaps 2-3-4 for 1-2-3 and leaves the 4 alone.
3. Your hand would be no closer to winning, and part of it would be exposed. Pass, and keep it concealed.
4. By contrast, with a pair of Red Dragons, claim a Red Dragon at once: that Pung scores extra.

### Exercise and knowledge check

- **exercise** (claimDecision): East, on your left, discards the 1 of Dots. You could claim it for a Chow. Do you?
  - you are: south
  - discard: One of Dots, discarded by east
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Two of Dots, Three of Dots, Four of Dots, East Wind, East Wind, South Wind, North Wind
  - hint: Which tiles would the Chow use?
  - hint: Would your hand be any closer to winning afterwards?
  - success: Patience: your hand stays concealed and just as close to winning.
  - **answer (from the rules engine)**: [pass]
- **m7-l3-q1** (claimDecision): Claim it, or pass?
  - you are: south
  - discard: Red Dragon, discarded by west
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Two of Dots, Three of Dots, Red Dragon, Red Dragon, South Wind, West Wind, North Wind
  - hint: What does a Pung of Dragons score?
  - **answer (from the rules engine)**: [pung]
- **m7-l3-q2** (claimDecision): Claim it, or pass?
  - you are: south
  - discard: Four of Dots, discarded by east
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Two of Dots, Three of Dots, East Wind, East Wind, South Wind, West Wind, North Wind
  - hint: Would 2-3-4 of Dots bring you a step closer?
  - **answer (from the rules engine)**: [chow]
- **m7-l3-q3** (claimDecision): Claim it, or pass?
  - you are: south
  - discard: Five of Characters, discarded by west
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, Five of Characters, Five of Characters, Two of Dots, Three of Dots
  - hint: Your hand is already ready. Would a Pung make it any closer?
  - **answer (from the rules engine)**: [pass]
- **m7-l3-q4** (multipleChoice): Which of these is a cost of claiming a discard?
  - hint: What happens to the set you make?
  - [x] Everyone can see the set, and you can never change it → Right: and an exposed set scores less than a concealed one.
  - [ ] You miss your next turn → You do not miss a turn. After claiming, you discard and play goes on from you.
  - [ ] You must draw an extra tile → Only a Kong gives you an extra (loose) tile.
- **m7-l3-q5** (multipleChoice): Compared with an exposed Pung, how many points does a concealed Pung of the same tiles score?
  - hint: Concealed sets are rewarded.
  - [x] Twice as many → Right: for example 4 instead of 2 for a Pung of 5s.
  - [ ] The same → Concealed Pungs score double.
  - [ ] Half as many → It is the other way round: concealed Pungs score double.

## m7-l4-reading-the-table: Reading the table

Objectives: Use the discards and exposed sets to count how many copies of a tile are left; Spot dead tiles and let them go; Notice what other players are collecting

### Explanation

1. There are four copies of every tile. Each copy you can see in a discard pile or in someone’s exposed set is one that can never come to you.
2. When every other copy of a tile you hold is visible, it is a dead tile. A dead honor can never become a set at all. A dead number tile can never be part of a pair or a Pung, only a Chow. Either way it is a good tile to let go.
   - caption: All three other North Winds are gone: your North Wind is dead.
   - tray "In your hand": North Wind
   - tray "Already discarded": North Wind, North Wind, North Wind
3. Counting helps with live tiles too. A lone East Wind with two East Winds already discarded has only one copy left to pair with, so it is weaker than a lone North Wind with all three still to come.
4. Exposed sets tell you what others are collecting. A player with two exposed Pungs of Bamboo may be building a hand of one suit, which scores well. Notice it, and think twice before you throw them the Bamboo they want.
   - tray "West has exposed": Two of Bamboo, Two of Bamboo, Two of Bamboo

### Demonstration

1. Two lone Winds: East and North. On their own they are equally weak.
2. Now look at the discards: three North Winds are already gone.
3. Your North Wind can never become a pair. Discard it and keep the East Wind.

### Exercise and knowledge check

- **exercise** (chooseDiscard): Look at the discards before you choose. Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Five of Characters, Six of Characters, Two of Bamboo, Three of Bamboo, Four of Bamboo, One of Dots, One of Dots, Eight of Bamboo, Eight of Bamboo, East Wind, North Wind
  - discards on the table: North Wind, North Wind, North Wind, Two of Bamboo, Nine of Characters, Four of Dots
  - hint: Two Winds are on their own.
  - hint: Count the North Winds you can see.
  - success: Right: the North Wind is dead, so it costs you nothing.
  - **answer (from the rules engine)**: [North Wind]
- **m7-l4-q1** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Five of Characters, Six of Characters, Two of Bamboo, Three of Bamboo, Four of Bamboo, One of Dots, One of Dots, Eight of Bamboo, Eight of Bamboo, East Wind, North Wind
  - opponents' sets: East Wind, East Wind, East Wind | Seven of Characters, Eight of Characters, Nine of Characters
  - hint: Look at the other players’ exposed sets.
  - **answer (from the rules engine)**: [East Wind]
- **m7-l4-q2** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Five of Characters, Six of Characters, Two of Bamboo, Three of Bamboo, Four of Bamboo, One of Dots, One of Dots, Eight of Bamboo, Eight of Bamboo, East Wind, North Wind
  - discards on the table: East Wind, East Wind, Nine of Dots, One of Bamboo
  - hint: How many copies of each Wind are left?
  - **answer (from the rules engine)**: [East Wind]
- **m7-l4-q3** (multipleChoice): What is a dead tile?
  - hint: How many copies of each tile are there?
  - [x] One whose every other copy is visible → Right: no copy is left to match it.
  - [ ] One of the loose tiles behind the break → Loose tiles are replacements for Flowers, Seasons and Kongs. A dead tile is one you hold whose other copies are all visible.
  - [ ] Any discarded tile → A discard is just a discard. A tile is dead when every other copy is visible.
- **m7-l4-q4** (multipleChoice): West has exposed a Pung of 3 Dots and a Pung of 6 Dots. What might West be collecting?
  - hint: Look at the suit.
  - [x] Dots → Right: West may be building a hand of one suit, so Dots you discard may help them.
  - [ ] Winds → Neither set is of Winds.
  - [ ] Nothing in particular → Two sets of the same suit are a clue worth noticing.
- **m7-l4-q5** (multipleChoice): You hold one Red Dragon. Two Red Dragons are in the discards. How many could still come to you?
  - hint: There are four of each tile.
  - [x] One → Right: 4 − 1 in your hand − 2 discarded = 1.
  - [ ] Two → Count your own: 4 − 1 − 2 = 1.
  - [ ] Three → The two discarded ones can never come back to you.

## m7-l5-spotting-your-chance: Spotting your chance

Objectives: Notice when one discard will make your hand ready; Choose the discard that leaves the most waits; Count how many tiles could still complete your hand

### Explanation

1. When your hand is one tile from ready, look at every possible discard. Often more than one would leave you ready, but not all of them are equally good.
2. Compare the waits each discard leaves. Two-in-a-row like 2-3 waits for a 1 or a 4: two kinds, up to eight tiles. An edge (8-9) or a gap (7-9) waits for one kind only.
   - tray "Waits for 1 or 4": Two of Dots, Three of Dots
   - tray "Waits only for 8": Seven of Dots, Nine of Dots
3. Then count what is left. A wait for a tile whose copies are already on the table is worth less: if three 4s of Dots are discarded, only one 4 is left to win with. More live tiles mean more chances to win.

### Demonstration

1. Three sets and a pair. The last three tiles are 2, 3 and 9 of Dots.
2. Discard the 9 and 2-3 waits for the 1 or the 4 of Dots: eight tiles could win.
3. Discard the 2 instead and 3 with 9 is no partial set at all: you would not be ready.
4. So the 9 goes, and you wait for two kinds of tile.

### Exercise and knowledge check

- **exercise** (chooseDiscard): One discard makes this hand ready with the most waits. Which tile is it?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Seven of Dots, Seven of Dots, East Wind, East Wind, Two of Dots, Three of Dots, Nine of Dots
  - hint: Which two of the three Dots work together?
  - hint: What would 2-3 of Dots wait for?
  - success: Ready, and waiting for two kinds of tile.
  - **answer (from the rules engine)**: [Nine of Dots]
- **m7-l5-q1** (findWaits): Which tiles would complete this hand?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Seven of Dots, Seven of Dots, East Wind, East Wind, Two of Dots, Three of Dots
  - hint: What can go on either side of 2-3?
  - **answer (from the rules engine)**: [One of Dots,Four of Dots]
- **m7-l5-q2** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, South Wind, South Wind, Five of Characters, Six of Characters, Eight of Characters
  - hint: Each discard of a Character leaves a different wait.
  - hint: Two in a row waits for two kinds of tile; a gap waits for one.
  - **answer (from the rules engine)**: [Eight of Characters]
- **m7-l5-q3** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, East Wind, East Wind, Three of Dots, Four of Dots, Six of Dots
  - hint: Which Dot can go and still leave two in a row?
  - **answer (from the rules engine)**: [Six of Dots,Nine of Dots]
- **m7-l5-q4** (multipleChoice): Two discards would both make your hand ready. One leaves a wait for the 4 of Bamboo only; the other for the 4 or the 7 of Bamboo. Which is better?
  - hint: More kinds of tile, more chances.
  - [x] The one waiting for the 4 or the 7 → Right: up to eight tiles could complete it instead of four.
  - [ ] The one waiting for the 4 only → A single wait gives you fewer chances to win.
  - [ ] They are equally good → Two kinds of tile give twice the chances of one.
- **m7-l5-q5** (multipleChoice): You wait for the 1 or the 4 of Dots. Three 4s of Dots are already discarded. How many tiles could still complete your hand?
  - hint: Count the live copies of each wait.
  - [x] Five → Right: four 1s of Dots and the last 4 of Dots.
  - [ ] Eight → Three of the 4s are gone: 4 + 1 = 5.
  - [ ] One → Do not forget the four 1s of Dots: 4 + 1 = 5.

## Test-out

- **m7-t-q1** (chooseDiscard): Which tile would you discard?
  - hand: Two of Characters, Three of Characters, Four of Characters, Two of Bamboo, Three of Bamboo, Four of Bamboo, Six of Dots, Seven of Dots, Red Dragon, Red Dragon, Nine of Characters, Eight of Bamboo, East Wind, East Wind
  - hint: Two tiles are alone. One is a 9.
  - **answer (from the rules engine)**: [Nine of Characters]
- **m7-t-q2** (chooseDiscard): Which tile would you discard?
  - hand: Three of Characters, Four of Characters, Five of Characters, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Two of Dots, Two of Dots, West Wind, West Wind, North Wind, Nine of Characters, Four of Bamboo, Six of Dots
  - hint: Which lone tile can never join a Chow?
  - **answer (from the rules engine)**: [North Wind]
- **m7-t-q3** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Five of Bamboo, Six of Bamboo, Seven of Bamboo, Three of Dots, Four of Dots, Eight of Dots, Eight of Dots, South Wind, Green Dragon, Six of Characters, Seven of Characters
  - discards on the table: Green Dragon, Green Dragon, Green Dragon, One of Characters, Nine of Bamboo
  - hint: Count the Green Dragons you can see.
  - **answer (from the rules engine)**: [Green Dragon]
- **m7-t-q4** (chooseDiscard): Which tile would you discard?
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, One of Dots, One of Dots, One of Dots, West Wind, West Wind, Eight of Bamboo, Seven of Characters, Eight of Characters
  - hint: One discard leaves you ready with two kinds of wait.
  - **answer (from the rules engine)**: [Eight of Bamboo]
- **m7-t-q5** (claimDecision): Claim it, or pass?
  - you are: south
  - discard: Green Dragon, discarded by north
  - hand: One of Characters, Two of Characters, Three of Characters, Four of Bamboo, Five of Bamboo, Six of Bamboo, Two of Dots, Three of Dots, Green Dragon, Green Dragon, South Wind, West Wind, North Wind
  - hint: A Pung of Dragons scores extra.
  - **answer (from the rules engine)**: [pung]
- **m7-t-q6** (claimDecision): Claim it, or pass?
  - you are: south
  - discard: Five of Bamboo, discarded by west
  - hand: Four of Characters, Five of Characters, Six of Characters, One of Bamboo, Two of Bamboo, Three of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, Five of Bamboo, Five of Bamboo, Two of Characters, Three of Characters
  - hint: Your hand is already ready.
  - **answer (from the rules engine)**: [pass]
- **m7-t-q7** (findWaits): Which tiles would complete this hand?
  - hand: Four of Characters, Five of Characters, Six of Characters, One of Bamboo, Two of Bamboo, Three of Bamboo, Seven of Dots, Eight of Dots, Nine of Dots, Five of Bamboo, Five of Bamboo, Two of Characters, Three of Characters
  - hint: What can go on either side of 2-3 of Characters? Then try regrouping 2-3 with 4-5-6.
  - **answer (from the rules engine)**: [One of Characters,Four of Characters,Seven of Characters]
- **m7-t-q8** (multipleChoice): Why is a 5 more useful than a 9 when both are on their own?
  - hint: Count the Chows each can join.
  - [x] A 5 fits three Chows, a 9 only one → Right: 3-4-5, 4-5-6, 5-6-7 against 7-8-9.
  - [ ] A 5 scores more → Pungs of 1s and 9s actually score more. The 5 is more flexible.
  - [ ] There is no difference → A 5 fits three Chows; a 9 fits one.
- **m7-t-q9** (multipleChoice): When is claiming a discard usually not worth it?
  - hint: What do you gain, and what do you show?
  - [x] When it does not bring your hand closer to winning → Right: you would expose part of your hand for nothing.
  - [ ] When it completes your hand → Always claim a tile that completes your hand.
  - [ ] When it makes a Pung of Dragons → A Pung of Dragons scores extra: usually worth claiming.
- **m7-t-q10** (multipleChoice): All three other copies of the East Wind you hold are on the table. What is it?
  - hint: Can it ever become a pair?
  - [x] A dead tile: a good one to discard → Right: it can never become a set.
  - [ ] A valuable honor to keep → With every other copy gone, it can never become a pair or a Pung.
