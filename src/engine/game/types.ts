/**
 * Game-engine types (data-model.md §3, contracts/game-engine.md). Plain JSON-serialisable data.
 */
import type { Seat, TileId } from '@/domain/tiles';
import type { Meld, RuleSetId, ScoreBreakdown, Settlement } from '@/engine/rules/types';

export interface Player {
  seat: Seat;
  controller: 'human' | 'computer';
  concealed: TileId[];
  melds: Meld[];
  bonus: TileId[];
  /** In order of discarding. A claimed discard stays listed and is marked in `taken`. */
  discards: TileId[];
  /** Indexes into `discards` of tiles another player claimed. */
  taken: number[];
}

export interface Wall {
  /** Drawn from the front. */
  live: TileId[];
  /** The dead wall (loose tiles): replacements are drawn from the end. */
  loose: TileId[];
  seed: number;
}

export type HandPhase =
  | 'dealing'
  | 'replacingBonus'
  | 'awaitingDraw'
  | 'awaitingAction'
  | 'awaitingClaims'
  | 'robbingWindow'
  | 'ended';

export type ClaimType = 'chow' | 'pung' | 'kong' | 'win';

export type GameAction =
  | { type: 'draw'; seat: Seat }
  | { type: 'discard'; seat: Seat; tile: TileId }
  | { type: 'declareKong'; seat: Seat; tiles: TileId[] }
  | { type: 'addToPung'; seat: Seat; tile: TileId }
  | { type: 'claim'; seat: Seat; claim: ClaimType; tiles: TileId[] }
  | { type: 'pass'; seat: Seat }
  | { type: 'declareWin'; seat: Seat };

/** A player's answer to a discard: the tiles from their hand that go with it, or pass. */
export type ClaimDecision = { claim: ClaimType; tiles: TileId[] } | { claim: 'pass' };

export type HandOutcome =
  | {
      type: 'win';
      winner: Seat;
      by: 'selfDraw' | 'discard' | 'robbingKong';
      from?: Seat;
      /** The winner's score and the payments (US5). */
      breakdown?: ScoreBreakdown;
      settlement?: Settlement;
    }
  | { type: 'draw'; reason: 'wallExhausted' };

export interface HandSetupOptions {
  seed: number;
  dealer: Seat;
  roundWind: Seat;
  humanSeat?: Seat;
}

export interface HandState {
  /** The rules the hand was dealt under; it is played and scored by them to the end. */
  ruleSetId: RuleSetId;
  roundWind: Seat;
  dealer: Seat;
  players: Record<Seat, Player>;
  wall: Wall;
  turn: Seat;
  phase: HandPhase;
  lastDiscard?: { tile: TileId; by: Seat };
  pendingClaims: Partial<Record<Seat, ClaimDecision>>;
  history: GameAction[];
  outcome?: HandOutcome;
  /** The last tile drawn was the loose tile after a Kong (for CC-DOUBLE-LOOSE-TILE). */
  kongReplacement?: boolean;
}

export type SetupStepId =
  | 'shuffle'
  | 'buildWall'
  | 'chooseDealer'
  | 'assignSeats'
  | 'breakWall'
  | 'deal'
  | 'replaceBonus'
  | 'dealerFirstTurn';

export const SETUP_ORDER: readonly SetupStepId[] = [
  'shuffle',
  'buildWall',
  'chooseDealer',
  'assignSeats',
  'breakWall',
  'deal',
  'replaceBonus',
  'dealerFirstTurn',
];

export interface SetupStep {
  id: SetupStepId;
  /** Coach template for the caption, for example "setup.deal". */
  captionKey: string;
  params?: Record<string, string>;
  /** The table at the end of this step. Before the deal, hands are empty and the wall is full. */
  state: HandState;
  /** Dice thrown in this step, if any (chooseDealer: per seat; breakWall: East's throw). */
  dice?: Partial<Record<Seat, [number, number]>>;
}

/** One finished hand of a game (data-model.md §3). */
export interface HandResult {
  handNumber: number;
  roundWind: Seat;
  dealer: Seat;
  outcome: HandOutcome;
}

/** A multi-hand game (FR-037, FR-037a; contract G-8). */
export interface Game {
  id: string;
  /** The rules the game is played under. Missing in games saved before feature 002: Chinese Classical. */
  ruleSetId?: RuleSetId;
  length: 'full' | 'eastOnly';
  /** Every hand's seed is derived from it. */
  seed: number;
  humanSeat: Seat;
  roundWind: Seat;
  dealer: Seat;
  handNumber: number;
  /** 0…3; the round wind advances when the deal has passed four times. */
  dealerPassesInRound: number;
  scores: Record<Seat, number>;
  results: HandResult[];
  currentHand?: HandState;
  status: 'inProgress' | 'finished';
}
