# Contract: Tile Domain and Rules Engine

**Folders**: `src/domain/tiles/`, `src/engine/rules/`, `src/engine/rulesets/chinese-classical/`.
**Consumers**: the game engine, coach, learning exercises, the UI (read-only), and tests.
**Constraints**: pure TypeScript with no React, DOM or storage imports. Every function is
deterministic and free of side effects. This boundary is enforced by lint rules and an
import-graph test (research R4).

```ts
// ── domain/tiles ───────────────────────────────────────────────────────────
export type Suit = 'characters' | 'bamboo' | 'dots';
export type Seat = 'east' | 'south' | 'west' | 'north';
export type TileKindId = string & { readonly __brand: 'TileKindId' }; // e.g. "dot-5"
export type TileId = string & { readonly __brand: 'TileId' };         // e.g. "dot-5#2"

export interface TileKind { /* fields as in data-model.md §1 */ }

export const TILE_KINDS: readonly TileKind[];            // 42 entries, in standard sort order
export function getKind(id: TileKindId): TileKind;       // throws on an unknown id (programmer error)
export function kindOf(tile: TileId): TileKindId;
export function createTileSet(): readonly TileId[];      // 144 tiles, in sort order
export function sortTiles(tiles: readonly TileId[]): TileId[];  // FR-011
export function describeTile(id: TileKindId | TileId): { nameEn: string; nameZh: string; ariaLabel: string };

// ── engine/rules ───────────────────────────────────────────────────────────
export type RuleId = string & { readonly __brand: 'RuleId' };  // e.g. "CC-CLAIM-CHOW-FROM-LEFT"
export interface RuleViolation { ruleId: RuleId; params?: Record<string, string> }
export type Result<T> = { ok: true; value: T } | { ok: false; violation: RuleViolation };

export type MeldType = 'pair' | 'chow' | 'pung' | 'kong';
export interface Meld { /* fields as in data-model.md §2 */ }

/** Checks whether these tiles form the requested set (or, if type is omitted, any set). */
export function validateMeld(tiles: readonly TileId[], type?: MeldType): Result<{ type: MeldType }>;

export interface HandInput {
  concealed: readonly TileId[];   // 14 + kongs when testing for a win; 13 + kongs when looking for waits
  melds: readonly Meld[];         // exposed sets and declared kongs
}
export interface HandAnalysis {
  complete: boolean;
  decompositions: Decomposition[];  // every valid split (empty if the hand is incomplete)
  waits?: { kinds: TileKindId[]; type: 'single' | 'multiple' };  // only for hands one tile short
}
export function analyzeHand(hand: HandInput, rules: RuleSet): HandAnalysis;

// ── RuleSet: what varies between variants (FR-005) ─────────────────────────
export interface RuleSet {
  id: 'chinese-classical';
  displayName: string;
  deadWallSize: number;                                   // per the Rules Reference (research R6 ⚠)
  limitHands: readonly LimitHandDefinition[];             // special complete hands
  claimPriority: readonly ('win' | 'pung' | 'kong' | 'chow')[];
  chowFromPreviousSeatOnly: true;
  multipleWinResolution: 'nextInTurnOrder';
  allowRobbingKong: boolean;
  scoreHand(ctx: ScoringContext): ScoreBreakdown;         // FR-041
  settle(outcome: WinContext, scores: ScoreBreakdown): Settlement;
  dealerRotation(outcome: HandOutcome): 'dealerStays' | 'dealPasses';
  startingScore: number;
  limit: number;
}
export const chineseClassical: RuleSet;

export interface ScoringContext {
  decomposition: Decomposition; melds: readonly Meld[]; bonus: readonly TileId[];
  winningTile: TileId; winBy: 'selfDraw' | 'discard' | 'robbingKong';
  seat: Seat; roundWind: Seat; isDealer: boolean;
  /* plus any situational flags the Rules Reference defines, e.g. lastTileOfWall, replacementTile */
}
```

## Guarantees (each one is backed by a test)

| # | Guarantee | Spec / constitution |
|---|-----------|---------------------|
| R-1 | `createTileSet()` returns 144 unique ids: 108 suit, 16 wind, 12 dragon, 4 flower, 4 season. | FR-007, SC-003 |
| R-2 | `validateMeld` rejects Chows that wrap around, Chows made of honor tiles, any set containing a bonus tile, and mixed suits. Each rejection has its own `ruleId`. | FR-022, US2 scenario 2 |
| R-3 | `analyzeHand` returns every decomposition. `complete` is true exactly when at least one exists. | FR-023 |
| R-4 | `waits.kinds` is exactly the set of kinds that, when added, make the hand complete. Kinds the player can already see all four of are excluded. | FR-024 |
| R-5 | `scoreHand` matches every Rules Reference fixture exactly (at least 30 fixtures). | FR-041, SC-009 |
| R-6 | `settle` returns deltas that sum to 0. Every payment involving East is doubled. | FR-003 |
| R-7 | Every `ruleId` emitted anywhere has a section in `docs/rules/chinese-classical.md`. | III.5, III.7 |
