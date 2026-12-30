import{t}from"./RulesPage-OLYMMrQh.js";import{m as e}from"./index-ChVef506.js";var n=`# Chinese Classical and Hong Kong: what differs

**Status**: Approved 2026-12-29, with \`docs/rules/hong-kong.md\` (tasks T021, T024).

This page lists every difference between the two rule sets Mahjong Academy teaches. Each row cites
the section of each Rules Reference that states the rule; those documents are authoritative, and
this page only points to them. Where a Hong Kong value is one of the approved decisions, the
decision number (D1–D15) from \`docs/rules/hong-kong.md\` is given.

## Differences

| Topic                      | Chinese Classical                                                             | Hong Kong                                                                                                   | Sections                                        |
| -------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Scoring unit               | Points (for sets, pairs and bonus tiles), multiplied by doubles               | Faan, added up pattern by pattern                                                                           | CC-SCORE-CALCULATION, HK-FAAN-COUNTING          |
| Minimum to win             | None: any complete hand wins                                                  | 3 faan; a complete hand worth less cannot be declared (D1)                                                  | CC-SCORE-MAHJONG, HK-WIN-MINIMUM-FAAN           |
| Limit                      | 1,000 points                                                                  | 10 faan; more is paid as 10 (D2)                                                                            | CC-LIMIT, HK-LIMIT                              |
| Points for sets            | Pungs, Kongs and valuable pairs score points; Chows score none                | Sets earn nothing by themselves; only patterns earn faan                                                    | CC-SCORE-PUNG, HK-FAAN-COUNTING                 |
| Going out                  | 20 points                                                                     | Nothing by itself                                                                                           | CC-SCORE-MAHJONG, HK-FAAN-COUNTING              |
| Single wait                | 2 points                                                                      | Not a pattern                                                                                               | CC-SCORE-SINGLE-WAIT, HK-FAAN-COUNTING          |
| All Chows                  | Not a pattern                                                                 | 1 faan (D7)                                                                                                 | CC-SCORE-CHOW, HK-FAAN-ALL-CHOWS                |
| No Flowers or Seasons      | Not a pattern                                                                 | 1 faan                                                                                                      | CC-SCORE-BONUS-TILE, HK-FAAN-NO-BONUS           |
| Flowers and Seasons        | 4 points each; a double for your own, and another on top for a full set       | No points; 1 faan for your own; 2 faan for a full set, your own included                                    | CC-SCORE-BONUS-TILE, HK-FAAN-OWN-FLOWER         |
| Concealed hand             | A double; a discard win still counts                                          | 1 faan, on a discard or a self-draw (D6): the same condition, in faan                                       | CC-DOUBLE-CONCEALED, HK-FAAN-CONCEALED          |
| Win on a replacement tile  | A double, plus the self-draw points                                           | 2 faan, self-drawn included                                                                                 | CC-DOUBLE-LOOSE-TILE, HK-FAAN-KONG-REPLACEMENT  |
| Dragon and wind sets       | A double each, plus points for the set                                        | 1 faan each                                                                                                 | CC-DOUBLE-DRAGON, HK-FAAN-DRAGON                |
| One-suit hands             | A double for one suit plus honours; three doubles for one suit                | 3 faan and 7 faan                                                                                           | CC-DOUBLE-ONE-SUIT, HK-FAAN-PURE-ONE-SUIT       |
| Patterns only in Hong Kong | —                                                                             | Mixed terminals and honors; Small and Great three Dragons; Small four Winds                                 | CC-SCORE-DOUBLES, HK-FAAN-SMALL-DRAGONS         |
| Limit hands                | Six: Thirteen Orphans, Heavenly, Earthly, Four Kongs, All Honours, Nine Gates | Those six, plus Great four Winds, All terminals and Four concealed Pungs                                    | CC-LIMIT-THIRTEEN-ORPHANS, HK-LIMIT-GREAT-WINDS |
| Losers' scores             | Losers score their own tiles and settle with each other                       | Losers score nothing and only pay the winner                                                                | CC-SCORE-LOSERS, HK-PAY-DISCARD                 |
| Who pays                   | Every loser pays the winner's full score, whoever discarded                   | Half-shooter: the discarder pays 2 × base, the others 1 × base; on a self-draw, all three pay 2 × base (D4) | CC-SETTLE-WINNER, HK-PAY-DISCARD                |
| Score to payment           | The score is the payment                                                      | The faan give a base from a table (D3)                                                                      | CC-SETTLE-WINNER, HK-FAAN-TABLE                 |
| Robbing the Kong, payment  | Like any win                                                                  | The robbed player pays as the discarder                                                                     | CC-DOUBLE-ROBBING-KONG, HK-PAY-ROBBING-KONG     |
| Dealer                     | East pays and receives double                                                 | No dealer bonus (D11)                                                                                       | CC-SETTLE-DEALER-DOUBLE, HK-PAY-DISCARD         |
| Starting score             | 2,000 each                                                                    | 0 each (D15)                                                                                                | CC-SCORE-START, HK-SCORE-START                  |
| Rotation                   | East keeps the deal on an East win or a draw                                  | The same (D12)                                                                                              | CC-ROTATION, HK-ROTATION                        |

## What stays the same

- The 144 tiles, including Flowers and Seasons (CC-TILES-SET, HK-TILES-SET).
- The sets: pairs, Chows, Pungs and Kongs, and the four-sets-and-a-pair hand
  (CC-HAND-FOUR-SETS-PAIR, HK-HAND-FOUR-SETS-PAIR).
- Building the wall, the 14-tile dead wall, dealing and replacing bonus tiles (CC-SETUP-WALL,
  HK-SETUP-WALL).
- Turn order, drawing and discarding (CC-TURN-ORDER, HK-TURN-ORDER).
- Claims: the window, Chow only from the left, priority, and the head bump when two players claim
  a win (CC-CLAIM-PRIORITY, HK-CLAIM-PRIORITY; CC-CLAIM-MULTIPLE-WIN, HK-CLAIM-MULTIPLE-WIN).
- Kongs, replacement tiles and robbing an added Kong (CC-KONG-ROBBING, HK-KONG-ROBBING).
- A drawn hand pays nothing (CC-WALL-EXHAUSTED, HK-WALL-EXHAUSTED).
`,r=e();function i(){return r.jsx(t,{markdown:n,citeRules:!0})}export{i as ComparisonPage};