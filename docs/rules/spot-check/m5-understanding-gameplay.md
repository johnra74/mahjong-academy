# Spot check: Module 5, Understanding Gameplay

Generated from the lesson content for the T187 review; the record is [../content-review.md](../content-review.md).
Read it against [the Rules Reference](../chinese-classical.md). This module relies on CC-TURN-ORDER, CC-TURN-DRAW, CC-TURN-DISCARD, CC-TURN-NOT-YOUR-TURN, CC-CLAIM-WINDOW, CC-CLAIM-CHOW-FROM-LEFT, CC-CLAIM-PUNG-ANY, CC-CLAIM-KONG-ANY, CC-CLAIM-PRIORITY, CC-CLAIM-MULTIPLE-WIN, CC-KONG-CONCEALED, CC-KONG-ADDED, CC-KONG-REPLACEMENT, CC-KONG-ROBBING, CC-WALL-EXHAUSTED.

An answer marked "from the rules engine" is computed by the engine, not written by hand: the content
lint (L-7) fails if an authored answer disagrees with it. Seats are East, South, West and North; a
tile list after "exposed" is a set already on the table. Note anything that reads wrongly or unclearly
in the "Owner spot-check" table of the review record.

## m5-l1-draw-and-discard: Draw and discard

Objectives: Follow the turn cycle: draw, think, discard; Know where discards go

### Explanation

1. Every turn has three parts. First, draw the next tile from the wall. Second, look at your hand and decide which tile you need least. Third, discard that tile face up in front of you.
2. You hold 13 tiles between turns. After drawing you have 14; after discarding you are back to 13. Discards stay face up in the order they were thrown, so everyone can see them.
3. Then play passes to the next player round the table: East, South, West, North. Only the player whose turn it is may draw or discard.

### Demonstration

1. East has 14 tiles and starts by discarding.
2. East discards the North Wind. Now it is your turn as South: draw a tile.
3. You discard the 9 of Characters. West’s turn.
4. West draws and discards the White Dragon. Then North, and round again.

### Exercise and knowledge check

- **exercise** (claimDecision): West has just discarded the 9 of Bamboo. Nothing in your hand goes with it. What do you do?
  - you are: north
  - discard: Nine of Bamboo, discarded by west
  - hand: Two of Characters, Five of Characters, Three of Dots, Seven of Dots, South Wind, West Wind, Green Dragon
  - hint: Can any of your tiles make a set with the 9 of Bamboo?
  - hint: If you cannot use a discard, you let it go.
  - success: You pass, and it is your turn to draw from the wall.
  - **answer (from the rules engine)**: [pass]
- **m5-l1-q1** (multipleChoice): What do you do first on your turn?
  - hint: Where do new tiles come from?
  - [x] Draw a tile from the wall → Right.
  - [ ] Discard a tile → First you draw, then you discard.
- **m5-l1-q2** (multipleChoice): How many tiles do you hold just after drawing?
  - hint: 13 plus one.
  - [x] 14 → Right.
  - [ ] 13 → You have 13 between turns, so 14 just after drawing.
- **m5-l1-q3** (multipleChoice): Where does your discard go?
  - hint: Everyone should see it.
  - [x] Face up in front of you, after your earlier discards → Right.
  - [ ] Back into the wall → Discards go face up in front of you, in order.
- **m5-l1-q4** (multipleChoice): It is South’s turn. May you, as West, discard now?
  - hint: Only one player acts at a time.
  - [x] No: only South may draw or discard → Right.
  - [ ] Yes → Only the player whose turn it is may draw or discard.
- **m5-l1-q5** (claimDecision): South discards the Red Dragon. You hold no Red Dragon. What do you do?
  - you are: west
  - discard: Red Dragon, discarded by south
  - hand: One of Characters, Two of Characters, Five of Bamboo, Eight of Dots, Nine of Dots, East Wind
  - hint: Is there anything to make a set with?
  - **answer (from the rules engine)**: [pass]

## m5-l2-claiming-a-discard: Claiming a discard

Objectives: Know what it means to claim a discard; Know what happens to a claimed set

### Explanation

1. A discard is not always lost. If it completes a set in your hand, you may claim it: call out, take the tile and use it straight away. Only the latest discard can be claimed, and only before the next player draws.
2. When you claim, you put the completed set face up on the table: it becomes an exposed set. Then you discard a tile, and play carries on from you, so some players may miss a turn.
3. The next lessons show who may claim what: a Chow only from the player before you, a Pung or Kong from anyone, and a winning tile from anyone.

### Demonstration

1. West discards the 6 of Dots. You hold two 6 of Dots.
2. You call “Pung!”, take it and lay the Pung face up.
3. Then you discard, and play continues from you.

### Exercise and knowledge check

- **exercise** (claimDecision): West discards the 6 of Dots. What do you do?
  - you are: south
  - discard: Six of Dots, discarded by west
  - hand: Six of Dots, Six of Dots, Two of Characters, Three of Characters, Eight of Bamboo, Red Dragon
  - hint: Look for two tiles that match the discard.
  - success: Claimed! Your Pung goes face up on the table.
  - **answer (from the rules engine)**: [pung]
- **m5-l2-q1** (multipleChoice): What does it mean to claim a discard?
  - hint: The tile is not lost.
  - [x] To take it and use it at once to complete a set → Right.
  - [ ] To ask for it back later → You take it straight away, or not at all.
- **m5-l2-q2** (multipleChoice): Which discard can you claim?
  - hint: Timing matters.
  - [x] Only the latest one, before the next player draws → Right.
  - [ ] Any discard on the table → Only the latest discard, and only before the next draw.
- **m5-l2-q3** (multipleChoice): What happens to a set completed with a claimed tile?
  - hint: Think about who can see it.
  - [x] It is put face up: exposed → Right.
  - [ ] It stays hidden in your hand → Claimed sets are put face up on the table.
- **m5-l2-q4** (claimDecision): North discards the Green Dragon. What do you do?
  - you are: west
  - discard: Green Dragon, discarded by north
  - hand: Green Dragon, Green Dragon, Four of Characters, Five of Characters, One of Bamboo
  - hint: Two matching tiles?
  - **answer (from the rules engine)**: [pung]
- **m5-l2-q5** (multipleChoice): After claiming for a Pung, what do you do next?
  - hint: You have one tile too many.
  - [x] Discard a tile → Right: play carries on from you.
  - [ ] Draw a tile → The claimed tile was your draw. Now you discard.

## m5-l3-claiming-a-chow: Claiming a Chow

Objectives: Claim a Chow from the player before you; Know why you cannot claim a Chow from anyone else

### Explanation

1. You may claim a discard to make a chow, but only from the player just before you in turn order. That player sits on your left. If you are South, you can claim a Chow only from East.
2. Why? A Chow is the easiest set to make, so it may only take the place of your own draw. From the player before you, nobody misses a turn: you were about to play anyway.
3. The only claim that ignores this rule is a claim to win, which you will see in Lesson 6. A Chow claimed from a discard is exposed, like any claimed set.

### Demonstration

1. East, the player before you, discards the 5 of Bamboo. You hold 4 and 6: you may claim it for a Chow.
2. This time North discards the 5 of Bamboo. North does not play just before you, so you cannot claim it for a Chow.

### Exercise and knowledge check

- **exercise** (claimDecision): You are South. North, sitting opposite you, discards the 5 of Bamboo. You hold the 4 and 6 of Bamboo. What do you do?
  - you are: south
  - discard: Five of Bamboo, discarded by north
  - hand: Four of Bamboo, Six of Bamboo, One of Characters, One of Characters, Nine of Dots
  - hint: Who plays just before South?
  - hint: A Chow can only come from the player on your left.
  - success: Right: you let it go, because a Chow can only come from the player before you.
  - **answer (from the rules engine)**: [pass]
- **m5-l3-q1** (claimDecision): You are South. East discards the 7 of Characters. What do you do?
  - you are: south
  - discard: Seven of Characters, discarded by east
  - hand: Five of Characters, Six of Characters, Two of Bamboo, Red Dragon
  - hint: East plays just before you.
  - **answer (from the rules engine)**: [chow]
- **m5-l3-q2** (claimDecision): You are West. North discards the 3 of Dots. What do you do?
  - you are: west
  - discard: Three of Dots, discarded by north
  - hand: One of Dots, Two of Dots, Nine of Characters, South Wind
  - hint: Who plays just before West?
  - **answer (from the rules engine)**: [pass]
- **m5-l3-q3** (claimDecision): You are North. West discards the 8 of Bamboo. What do you do?
  - you are: north
  - discard: Eight of Bamboo, discarded by west
  - hand: Seven of Bamboo, Nine of Bamboo, Four of Dots, White Dragon
  - hint: West plays just before North.
  - **answer (from the rules engine)**: [chow]
- **m5-l3-q4** (multipleChoice): From whom may you claim a Chow?
  - hint: Only one player.
  - [x] Only the player just before you, on your left → Right.
  - [ ] Any player → That is true for Pungs. A Chow comes only from the player before you.
- **m5-l3-q5** (multipleChoice): Why may a Chow come only from the player before you?
  - hint: Think about whose turn it would have been.
  - [x] It takes the place of your own draw, so nobody misses a turn → Exactly.
  - [ ] Chows score more that way → It is about turns: your claim just replaces your own draw.

## m5-l4-claiming-a-pung: Claiming a Pung

Objectives: Claim a Pung from any player; Know that play jumps to the claimer

### Explanation

1. If you hold two tiles identical to a discard, you may claim it for a pung from any player at all, not just the one before you. Call “Pung!”, take the tile and expose the set.
2. Play then jumps to you: you discard, and the player after you goes next. Anyone between the discarder and you misses their turn.
3. You never have to claim. Claiming exposes your set, so others learn what you are collecting, and exposed sets score less. Module 7 helps you decide when it is worth it.

### Demonstration

1. West discards a Red Dragon. You hold two: you may claim it for a Pung, even though West plays after you.
2. Your Pung goes face up. It is your turn now, so you discard, and North and East miss their turns.

### Exercise and knowledge check

- **exercise** (claimDecision): You are South. West discards a Red Dragon. You hold two Red Dragons. What do you do?
  - you are: south
  - discard: Red Dragon, discarded by west
  - hand: Red Dragon, Red Dragon, Four of Characters, Five of Characters, Nine of Bamboo
  - hint: A Pung can be claimed from any player.
  - success: Pung! Play jumps to you.
  - **answer (from the rules engine)**: [pung]
- **m5-l4-q1** (claimDecision): You are East. West, opposite you, discards the 2 of Bamboo. What do you do?
  - you are: east
  - discard: Two of Bamboo, discarded by west
  - hand: Two of Bamboo, Two of Bamboo, Five of Dots, Six of Dots, North Wind
  - hint: Two matching tiles: from whom can you claim a Pung?
  - **answer (from the rules engine)**: [pung]
- **m5-l4-q2** (claimDecision): You are North. South discards the 9 of Dots. You hold one 9 of Dots. What do you do?
  - you are: north
  - discard: Nine of Dots, discarded by south
  - hand: Nine of Dots, Three of Characters, Four of Characters, East Wind
  - hint: How many matching tiles does a Pung claim need?
  - **answer (from the rules engine)**: [pass]
- **m5-l4-q3** (multipleChoice): From whom may you claim a Pung?
  - hint: Not only the player before you.
  - [x] Any player → Right.
  - [ ] Only the player before you → That rule is for Chows. A Pung can come from anyone.
- **m5-l4-q4** (multipleChoice): You claim a Pung from the player after you. Who plays next?
  - hint: Play jumps to the claimer.
  - [x] You discard, then the player after you → Right.
  - [ ] The player after the discarder → Play jumps to you: you discard, and the player after you goes next.
- **m5-l4-q5** (multipleChoice): Must you claim a discard whenever you can?
  - hint: It is a choice.
  - [x] No, it is your choice → Right. Claiming exposes your set.
  - [ ] Yes, always → You never have to claim.

## m5-l5-kongs-in-play: Kongs in play

Objectives: Make a Kong in the three possible ways; Take the replacement tile; Know about robbing the Kong

### Explanation

1. There are three ways to make a kong. Claimed: you hold three identical tiles and claim the fourth from any player’s discard. Concealed: you hold all four yourself, and on your turn you lay them down with the two end tiles face down. Added: you draw the fourth tile for a Pung you have already exposed and add it on your turn.
2. Every Kong uses an extra tile, so straight after making one you draw a replacement from the loose tiles. Then you may win, make another Kong, or discard. You cannot make a Kong once the wall is empty.
3. Robbing the Kong: when someone adds a tile to their Pung, anyone who needs that exact tile to win may take it and win, as if it were a discard. Only added Kongs can be robbed.

### Demonstration

1. You hold three 8 of Characters. South discards the fourth.
2. You claim it for a Kong and draw a loose tile as a replacement.
3. A concealed Kong: all four drawn yourself, shown with the end tiles face down.
4. You draw the fourth 5 of Dots for your exposed Pung, and add it to make a Kong.

### Exercise and knowledge check

- **exercise** (claimDecision): You are West. East discards the 8 of Characters, and you hold three. What do you do?
  - you are: west
  - discard: Eight of Characters, discarded by east
  - hand: Eight of Characters, Eight of Characters, Eight of Characters, Three of Bamboo, One of Dots
  - hint: Three matching tiles in your hand.
  - hint: With three matching tiles you could make a Pung, or even a Kong.
  - success: Kong! Now draw a loose tile.
  - **answer (from the rules engine)**: [kong,pung]
- **m5-l5-q1** (claimDecision): You are South. North discards the East Wind, and you hold three. What do you do?
  - you are: south
  - discard: East Wind, discarded by north
  - hand: East Wind, East Wind, East Wind, Five of Characters, Six of Characters
  - hint: Three matching tiles.
  - **answer (from the rules engine)**: [kong,pung]
- **m5-l5-q2** (multipleChoice): What must you do straight after making any Kong?
  - hint: A Kong uses an extra tile.
  - [x] Draw a replacement from the loose tiles → Right.
  - [ ] Discard two tiles → You draw a loose tile as a replacement.
- **m5-l5-q3** (multipleChoice): How is a concealed Kong shown?
  - hint: It was never claimed.
  - [x] Laid down with the two end tiles face down → Right.
  - [ ] Kept secret in your hand → You lay it down so everyone knows it is a Kong, with the end tiles face down.
- **m5-l5-q4** (multipleChoice): Which Kong can be robbed?
  - hint: The fourth tile is shown to everyone first.
  - [x] One made by adding a tile to an exposed Pung → Right: only added Kongs.
  - [ ] A concealed Kong → Only added Kongs can be robbed.
- **m5-l5-q5** (multipleChoice): The wall is empty. Can you still make a Kong?
  - hint: You would need a replacement.
  - [x] No → Right: no Kongs once the wall is empty.
  - [ ] Yes → A Kong needs a replacement tile, so not once the wall is empty.

## m5-l6-priority-and-the-end-of-the-wall: Who gets the tile, and the end of the wall

Objectives: Settle two claims for the same discard; Know what happens when the wall runs out

### Explanation

1. Sometimes two players want the same discard. A claim to win beats everything. A Pung or Kong beats a Chow. Whoever loses keeps their tiles, and play goes on from the winner of the claim.
2. Any player may claim a discard to win, even one who could not take it for a Chow. If two players claim it to win, only one wins: the first of them in turn order after the discarder.
3. If the wall runs out and nobody has won, the hand is a drawn hand: nobody scores. The dealer keeps the deal, and a new hand is set up.

### Demonstration

1. South wants the 5 of Dots for a Chow, North for a Pung. The Pung comes first: North gets it.
2. West wants a Pung, but East can win with it. A win beats everything: East gets it.

### Exercise and knowledge check

- **exercise** (claimDecision): East discards the 5 of Dots. South calls “Chow!” and North calls “Pung!”. Who gets it?
  - you are: south
  - discard: Five of Dots, discarded by east
  - claims: south chow; north pung
  - hint: Which is stronger, a Chow or a Pung?
  - **answer (from the rules engine)**: north
- **m5-l6-q1** (claimDecision): South discards the 5 of Dots. West calls “Pung!” and East calls “Mahjong!”. Who gets it?
  - you are: west
  - discard: Five of Dots, discarded by south
  - claims: west pung; east win
  - hint: What beats everything?
  - **answer (from the rules engine)**: east
- **m5-l6-q2** (claimDecision): South discards the 5 of Dots. Both East and North call “Mahjong!”. Who wins?
  - you are: east
  - discard: Five of Dots, discarded by south
  - claims: east win; north win
  - hint: After South come West, then North, then East.
  - **answer (from the rules engine)**: north
- **m5-l6-q3** (claimDecision): You are West. East discards the 5 of Dots, which completes your hand. What do you do?
  - you are: west
  - discard: Five of Dots, discarded by east
  - hand: One of Characters, Two of Characters, Three of Characters, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Four of Dots, Four of Dots, Four of Dots, East Wind, East Wind, East Wind, Five of Dots
  - hint: Can anyone claim a winning tile?
  - **answer (from the rules engine)**: [win]
- **m5-l6-q4** (multipleChoice): The wall runs out and nobody has won. What happens?
  - hint: Nobody completed a hand.
  - [x] The hand is drawn: nobody scores, and the dealer deals again → Right.
  - [ ] The player with the best hand wins → Nobody wins: it is a drawn hand.
- **m5-l6-q5** (multipleChoice): A Chow and a Pung are both claimed for the same discard. Who gets it?
  - hint: Remember the order: a win, then a Pung or Kong, then a Chow.
  - [x] The Pung → Right: a Pung or Kong beats a Chow.
  - [ ] The Chow, if it was called first → Speed does not matter: the Pung beats the Chow.

## Test-out

- **m5-t-q1** (claimDecision): You are South. East discards the 3 of Bamboo. What do you do?
  - you are: south
  - discard: Three of Bamboo, discarded by east
  - hand: One of Bamboo, Two of Bamboo, Seven of Dots, North Wind
  - hint: East plays before you.
  - **answer (from the rules engine)**: [chow]
- **m5-t-q2** (claimDecision): You are South. West discards the 3 of Bamboo. What do you do?
  - you are: south
  - discard: Three of Bamboo, discarded by west
  - hand: One of Bamboo, Two of Bamboo, Seven of Dots, North Wind
  - hint: Does West play just before South?
  - **answer (from the rules engine)**: [pass]
- **m5-t-q3** (claimDecision): You are East. South discards the White Dragon. What do you do?
  - you are: east
  - discard: White Dragon, discarded by south
  - hand: White Dragon, White Dragon, One of Characters, Nine of Characters
  - hint: Two matching tiles.
  - **answer (from the rules engine)**: [pung]
- **m5-t-q4** (claimDecision): You are North. South discards the 4 of Characters. What do you do?
  - you are: north
  - discard: Four of Characters, discarded by south
  - hand: Four of Characters, Four of Characters, Four of Characters, Eight of Bamboo
  - hint: Three matching tiles.
  - **answer (from the rules engine)**: [kong,pung]
- **m5-t-q5** (claimDecision): You are East. North discards the 5 of Dots. What do you do?
  - you are: east
  - discard: Five of Dots, discarded by north
  - hand: One of Characters, Two of Characters, Three of Characters, Seven of Bamboo, Eight of Bamboo, Nine of Bamboo, Four of Dots, Four of Dots, Four of Dots, East Wind, East Wind, East Wind, Five of Dots
  - hint: Does it complete your hand?
  - **answer (from the rules engine)**: [win]
- **m5-t-q6** (claimDecision): East discards the 5 of Dots. South calls “Chow!” and West calls “Pung!”. Who gets it?
  - you are: south
  - discard: Five of Dots, discarded by east
  - claims: south chow; west pung
  - hint: Pung or Chow?
  - **answer (from the rules engine)**: west
- **m5-t-q7** (multipleChoice): What are the three parts of a turn?
  - hint: Start with the wall.
  - [x] Draw, decide, discard → Right.
  - [ ] Discard, draw, decide → Draw first, then decide, then discard.
- **m5-t-q8** (multipleChoice): After a Kong, what do you draw?
  - hint: From behind the break.
  - [x] A loose tile → Right.
  - [ ] Nothing → Every Kong earns a loose tile as a replacement.
- **m5-t-q9** (multipleChoice): Which Kong can be robbed?
  - hint: Shown to everyone first.
  - [x] An added Kong → Right.
  - [ ] A concealed Kong → Only added Kongs can be robbed.
- **m5-t-q10** (multipleChoice): The wall runs out with no winner. Who deals next?
  - hint: Nobody won.
  - [x] The same dealer → Right: the dealer keeps the deal after a drawn hand.
  - [ ] The next player → After a drawn hand the dealer keeps the deal.
