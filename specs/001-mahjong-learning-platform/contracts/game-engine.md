# Contract: Game Engine, Opponents and Coach

**Folders**: `src/engine/game/`, `src/engine/ai/`, `src/coach/`.
**Consumers**: the practice and play UI, setup and gameplay lesson exercises, and the simulation
tests.
**Constraints**: pure and synchronous. The state is plain JSON-serialisable data. Pacing and
timers live in the UI layer (research R7).

```ts
// ── engine/game ────────────────────────────────────────────────────────────
export type GameAction =
  | { type: 'draw'; seat: Seat }
  | { type: 'discard'; seat: Seat; tile: TileId }
  | { type: 'declareKong'; seat: Seat; tiles: TileId[] }        // concealed kong
  | { type: 'addToPung'; seat: Seat; tile: TileId }             // turns an exposed pung into a kong
  | { type: 'claim'; seat: Seat; claim: 'chow' | 'pung' | 'kong' | 'win'; tiles: TileId[] }
  | { type: 'pass'; seat: Seat }
  | { type: 'declareWin'; seat: Seat };                          // self-draw

export interface HandSetupOptions { seed: number; dealer: Seat; roundWind: Seat; humanSeat?: Seat }
export function dealHand(opts: HandSetupOptions, rules: RuleSet): HandState;   // FR-026
export function setupSteps(opts: HandSetupOptions, rules: RuleSet): SetupStep[]; // for the M4 demo and simulation

export function legalActions(state: HandState, seat: Seat, rules: RuleSet): GameAction[];
export function apply(state: HandState, action: GameAction, rules: RuleSet): Result<HandState>;
export function explainIllegal(state: HandState, action: GameAction, rules: RuleSet): RuleViolation | null;

// Multi-hand game (FR-037, FR-037a)
export function startGame(opts: { seed: number; length: 'full' | 'eastOnly'; humanSeat: Seat }, rules: RuleSet): Game;
export function finishHand(game: Game, rules: RuleSet): Game;   // applies settlement, rotates the deal and round
export function nextHand(game: Game, rules: RuleSet): Game;     // deals the next HandState, or finishes the game

// ── engine/ai ──────────────────────────────────────────────────────────────
export interface OpponentPolicy {
  id: string;
  /** Must return an element of legalActions(state, seat). */
  choose(state: HandState, seat: Seat, rules: RuleSet, rng: () => number): GameAction;
}
export const beginnerPolicy: OpponentPolicy;   // research R7

// ── coach ──────────────────────────────────────────────────────────────────
export interface Explanation {
  templateId: string;                         // e.g. "coach.claim.pungAvailable"
  tiles?: TileId[];
  ruleId?: RuleId;
  params?: Record<string, string | number>;
}
export function coachMoments(state: HandState, seat: Seat, rules: RuleSet): Explanation[]; // FR-034
export function hint(state: HandState, seat: Seat, rules: RuleSet): { action: GameAction; why: Explanation[] }; // FR-035
export function whyIllegal(v: RuleViolation): Explanation;
export interface VisibleContext { discards?: TileId[]; exposed?: TileId[][] } // others' discards and exposed sets
export function rankDiscards(hand: HandInput, visible: VisibleContext): { tile: TileId; usefulness: number; why: Explanation }[]; // US6: best discard first (lowest usefulness); ranked by shanten after the discard, then live tiles that would help, then the usefulness band
```

## Guarantees (each one is backed by a test)

| # | Guarantee | Spec |
|---|-----------|------|
| G-1 | `apply` succeeds **if and only if** the action is in `legalActions`. Every other action fails with a `RuleViolation`. | FR-031, SC-008 |
| G-2 | After `dealHand`, the dealer has 14 playable tiles and every other player 13. Every bonus tile has been set aside and replaced, repeatedly where needed. | FR-026, US3 scenario 4 |
| G-3 | All 144 tiles are accounted for after every `apply` (property test). | invariant |
| G-4 | A Chow can be claimed only by the seat after the discarder. Simultaneous claims resolve as win > Pung/Kong > Chow; when two players claim a win, the next in turn order takes it. | FR-028, US3 scenarios 2 and 3 |
| G-5 | A Kong always triggers exactly one replacement draw, or ends the hand if the Rules Reference says no tiles remain. | FR-029 |
| G-6 | When no tiles remain to draw, the hand ends as `{ type: 'draw', reason: 'wallExhausted' }`. | FR-030 |
| G-7 | `beginnerPolicy.choose` returns a legal action in 100% of the simulated decisions (1,000 or more hands). | FR-033 |
| G-8 | A full game passes the deal and advances the round wind per `RuleSet.dealerRotation`. It has at least 16 hands. `Σ scores` stays the same. | FR-037, SC-007a |
| G-9 | The same seed and the same actions give the same state (needed for resume and fixtures). | FR-040 |
| G-10 | Every `Explanation.templateId` has an English template, and each template uses only the params it is given. | FR-034 |
