# Contract: Rules Engine Changes for Hong Kong

Extends [feature 001's rules-engine contract](../../001-mahjong-learning-platform/contracts/rules-engine.md)
and [game-engine contract](../../001-mahjong-learning-platform/contracts/game-engine.md). Types are
in [data-model.md](../data-model.md) §1–3. Everything here is pure TypeScript in `src/engine`, with
no React.

## Public surface

| Export | Module | Contract |
|--------|--------|----------|
| `RuleSetId` | `rules/types` | `'chinese-classical' \| 'hong-kong'` |
| `RuleSet` | `rules/types` | Adds `scoringUnit`, `minimumToWin`, `ruleIds`, `rulesDocument` |
| `getRuleSet(id)` / `RULE_SETS` | `rules/registry` | Returns the rule set for an id; `RULE_SETS` lists both, in display order |
| `CC_RULES`, `HK_RULES` | `rules/ruleIds` | Rule-id tables. `CC_RULES` values are unchanged from feature 001 |
| `hongKong` | `rulesets/hong-kong` | The Hong Kong `RuleSet` |
| `evaluateWin(state, seat, winBy, tile, rules)` | `game/evaluateWin` | → `WinEvaluation`. The only place the scoring context for a possible win is built |
| `scoreWin(state, rules)` | `game/scoreOutcome` | Unchanged signature, now built on `evaluateWin` |
| `faanOutlook(hand, seat, rules)` | `ai/faanPlan` | → `{ bestReachable: number; routes: { patternId; faan }[] }`. Used by the policy and the coach |

## Behaviour

- **Win legality** (`explainIllegal`, which feeds `legalActions` and `apply`):
  - `declareWin` and `claim: 'win'` are legal only when `complete && meetsMinimum`;
  - otherwise the violation is `rules.ruleIds.WIN_MINIMUM_FAAN` with params `{ faan, minimum }`,
    or the existing not-complete violation. The minimum check runs only when
    `rules.minimumToWin > 0`; `WIN_MINIMUM_FAAN` is an optional key of `RuleIdTable`, and a test
    asserts it is present for every rule set whose `minimumToWin > 0`.
- **Hong Kong scoring** (`hongKong.scoreHand`):
  - limit hands are checked first;
  - then the faan patterns in the Rules Reference are applied, with exclusions;
  - the total is capped at 10;
  - `finalScore` is the base payment from the faan table;
  - every decomposition is scored, and the best is the most faan, then the highest base.
- **Hong Kong payment** (`hongKong.settle`): half-shooter per data-model §2. There are no
  dealer multipliers and no settlement between losers.
- **Hong Kong rotation**: the dealer stays on a dealer win and on a drawn hand. Otherwise the deal
  passes, and the round wind advances after the North seat's deal passes (as in Chinese
  Classical).
- **Shared mechanics**: claims, priority, Chow from the left, Kongs, robbing and the exhausted
  wall run through the same engine code. Their violations cite `rules.ruleIds.<NAME>`, so a Hong
  Kong hand cites `HK-…` and a Chinese Classical hand cites `CC-…`.

## Guarantees (tested)

| # | Guarantee | Spec |
|---|-----------|------|
| HR-1 | Every Chinese Classical test from feature 001 passes unchanged, including fixtures, simulations and end-to-end tests. Chinese Classical's `minimumToWin` is 0. | SC-HK-007 |
| HR-2 | `hongKong.scoreHand` and `settle` reproduce every worked example in `docs/rules/hong-kong.md` (≥ 30): each pattern line, the total faan, the cap, the base and every payment. | FR-HK-004, SC-HK-001 |
| HR-3 | Property: for random complete Hong Kong hands, `declareWin` is legal **if and only if** `evaluateWin(...).breakdown.faan ≥ 3`. | FR-HK-008 |
| HR-4 | Every violation and score line produced under the Hong Kong rule set cites an `HK-` id that has a `{#ID}` section in `docs/rules/hong-kong.md`, and none cites `CC-`. The reverse holds for Chinese Classical. | FR-HK-007, R-7 |
| HR-5 | Hong Kong `settle` deltas sum to 0. A drawn hand produces no payments. | FR-HK-010 |
| HR-6 | The simulation of 1,000 Hong Kong hands accepts no illegal action and no below-minimum win, and ends every hand in a valid win or a draw. | SC-HK-002 |
| HR-7 | The simulation of 100 Hong Kong games: running totals equal the sum of the payments, and the dealer and round wind follow HK-ROTATION. | SC-HK-003 |
| HR-8 | On seeds 1–1000, computer players' ready-hand conversion under Hong Kong rules (ready hands that could make a legal win, then won) is at least their Chinese Classical conversion, and at most 35% of Hong Kong hands are drawn. | FR-HK-018 |
| HR-9 | `evaluateWin` with any decomposition takes ≤ 10 ms, and the faan scorer ≤ 1 ms per decomposition. | plan Performance Goals |
