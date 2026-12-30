/**
 * Rules-engine types (contracts/rules-engine.md). Pure data: no classes, no UI.
 */
import type { RuleSetId } from '@/domain/ruleSetId';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';

/** Stable id of a Rules Reference section, for example "CC-CLAIM-CHOW-FROM-LEFT". */
export type RuleId = string & { readonly __brand: 'RuleId' };

export interface RuleViolation {
  ruleId: RuleId;
  params?: Record<string, string>;
}

export type Result<T> = { ok: true; value: T } | { ok: false; violation: RuleViolation };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T = never>(ruleId: RuleId, params?: Record<string, string>): Result<T> {
  return { ok: false, violation: params ? { ruleId, params } : { ruleId } };
}

export type MeldType = 'pair' | 'chow' | 'pung' | 'kong';

export interface Meld {
  type: MeldType;
  tiles: TileId[];
  concealed: boolean;
  /** Kongs only: how the Kong was made. `added` = an exposed Pung upgraded to a Kong. */
  kongKind?: 'concealed' | 'claimed' | 'added';
  /** Exposed melds only: who discarded the claimed tile. */
  claimedFrom?: Seat;
}

/** A set as found by hand analysis (tiles by kind, no physical copies needed). */
export interface DecomposedSet {
  type: MeldType;
  kinds: TileKindId[];
  /** True when the set came from a fixed (exposed or declared) meld rather than the search. */
  fixed: boolean;
  concealed: boolean;
}

export type Decomposition =
  | { kind: 'standard'; sets: DecomposedSet[]; pair: DecomposedSet }
  | { kind: 'limitHand'; limitHandId: string; name: string };

export interface HandInput {
  /** 14 + kongs when testing for a win; 13 + kongs when looking for waits. */
  concealed: readonly (TileId | TileKindId)[];
  /** Exposed sets and declared Kongs. */
  melds: readonly Meld[];
  /** Tiles the player can see elsewhere (discards, other exposed sets), used to drop dead waits. */
  visible?: readonly (TileId | TileKindId)[];
}

export interface HandAnalysis {
  complete: boolean;
  /** Every valid split (empty if the hand is incomplete). */
  decompositions: Decomposition[];
  /** Only for hands one tile short of complete. */
  waits?: { kinds: TileKindId[]; type: 'single' | 'multiple' };
}

/** A special complete hand that doesn't follow four sets plus a pair. */
export interface LimitHandDefinition {
  id: string;
  name: string;
  ruleId: RuleId;
  /** Given the concealed kinds (sorted count vector) and fixed melds, is this limit hand formed? */
  matches(counts: readonly number[], melds: readonly Meld[]): boolean;
}

export type ScoringElementId = string;

export interface ScoreLine {
  element: ScoringElementId;
  label: string;
  points?: number;
  doubles?: number;
  /** Faan scoring only: what this pattern is worth. */
  faan?: number;
  ruleId: RuleId;
}

/** The unit a rule set scores in (data-model §1). */
export type ScoringUnit = 'points' | 'faan';

export interface ScoreBreakdown {
  unit: ScoringUnit;
  lines: ScoreLine[];
  /** Points only; 0 for faan. */
  basePoints: number;
  /** Points only; 0 for faan. */
  totalDoubles: number;
  rawScore: number;
  /** Faan only: the sum of the lines before the limit. */
  totalFaan?: number;
  /** Faan only: after the limit cap. */
  faan?: number;
  limitApplied: boolean;
  /** Whether the hand reaches the rule set's minimum to win (always true when there is none). */
  meetsMinimum: boolean;
  /** Points: the hand's score. Faan: the base payment for `faan`. */
  finalScore: number;
  decompositionUsed: Decomposition;
}

export interface Payment {
  from: Seat;
  to: Seat;
  amount: number;
}

export interface Settlement {
  payments: Payment[];
  deltas: Record<Seat, number>;
}

export type WinMethod = 'selfDraw' | 'discard' | 'robbingKong';

export interface ScoringContext {
  decomposition: Decomposition;
  melds: readonly Meld[];
  bonus: readonly TileId[];
  winningTile: TileId;
  winBy: WinMethod;
  /** The winner's seat wind for this hand (East is the dealer), not their table position. */
  seat: Seat;
  roundWind: Seat;
  isDealer: boolean;
  /** Situational flags the Rules Reference defines, for example lastTileOfWall. */
  flags?: Readonly<Record<string, boolean>>;
}

export interface WinContext {
  winner: Seat;
  dealer: Seat;
  winBy: WinMethod;
  from?: Seat;
  /** Each loser's own hand score, for the losers' settlement among themselves. */
  loserScores: Partial<Record<Seat, number>>;
}

/** A loser's tiles, scored so the losers can settle with each other (CC-SCORE-LOSERS). */
export interface LoserHand {
  concealed: readonly (TileId | TileKindId)[];
  melds: readonly Meld[];
  bonus: readonly (TileId | TileKindId)[];
  /** The loser's seat wind for this hand. */
  seatWind: Seat;
  roundWind: Seat;
}

/** The parts of a hand's outcome that deal rotation depends on. */
export type OutcomeSummary = { type: 'win'; winner: Seat } | { type: 'draw' };

/** Every rule set the app offers (data-model §1). */
export type { RuleSetId };

/**
 * The rule ids the shared engine and coach cite, looked up on the current rule set so that a
 * hand only ever cites its own variant's Rules Reference (FR-HK-007, research R7).
 */
export type SharedRuleName =
  | 'MELD_PAIR'
  | 'MELD_PUNG'
  | 'MELD_KONG'
  | 'MELD_CHOW'
  | 'MELD_CHOW_NO_WRAP'
  | 'MELD_CHOW_SUITS_ONLY'
  | 'MELD_NO_BONUS'
  | 'MELD_SAME_KIND'
  | 'MELD_SIZE'
  | 'HAND_FOUR_SETS_PAIR'
  | 'HAND_WAITS'
  | 'SETUP_WALL'
  | 'SETUP_DEALER'
  | 'SETUP_DEAL'
  | 'SETUP_BONUS_REPLACE'
  | 'TURN_ORDER'
  | 'TURN_DRAW'
  | 'TURN_DISCARD'
  | 'TURN_NOT_YOUR_TURN'
  | 'CLAIM_WINDOW'
  | 'CLAIM_CHOW_FROM_LEFT'
  | 'CLAIM_PUNG_ANY'
  | 'CLAIM_KONG_ANY'
  | 'CLAIM_PRIORITY'
  | 'CLAIM_MULTIPLE_WIN'
  | 'KONG_CONCEALED'
  | 'KONG_ADDED'
  | 'KONG_REPLACEMENT'
  | 'KONG_ROBBING'
  | 'WALL_EXHAUSTED';

export type RuleIdTable = { readonly [N in SharedRuleName]: RuleId } & {
  /** Present only when the rule set has a minimum to win (`minimumToWin > 0`). */
  readonly WIN_MINIMUM_FAAN?: RuleId;
};

/** What varies between Mahjong variants (FR-005, constitution III.8). */
export interface RuleSet {
  id: RuleSetId;
  displayName: string;
  scoringUnit: ScoringUnit;
  /** The least a complete hand must be worth to be won, in `scoringUnit` (0: no minimum). */
  minimumToWin: number;
  /** This rule set's ids for the rules the shared engine and coach cite. */
  ruleIds: RuleIdTable;
  /** Its Rules Reference, for "Why?" links and the id-coverage test. */
  rulesDocument: string;
  deadWallSize: number;
  limitHands: readonly LimitHandDefinition[];
  claimPriority: readonly ('win' | 'pung' | 'kong' | 'chow')[];
  chowFromPreviousSeatOnly: true;
  multipleWinResolution: 'nextInTurnOrder';
  allowRobbingKong: boolean;
  scoreHand(ctx: ScoringContext): ScoreBreakdown;
  scoreLoser(hand: LoserHand): number;
  settle(win: WinContext, winnerScore: ScoreBreakdown): Settlement;
  dealerRotation(dealer: Seat, outcome: OutcomeSummary): 'dealerStays' | 'dealPasses';
  startingScore: number;
  limit: number;
}
