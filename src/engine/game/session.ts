/**
 * The practice table's saved session (data-model.md §3 "PracticeSession"). It lives here, beside
 * HandState, so both the UI and persistence can use it.
 */
import { isRuleSetId } from '@/engine/rules/registry';
import type { Pace } from '@/domain/settings';
import { SEATS, createTileSet } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';
import type { Game, HandState } from './types';

export interface PracticeSession {
  hand: HandState;
  /** The learner's own arrangement of their concealed tiles; a newly drawn tile goes at the end. */
  handOrder: TileId[];
  /** Snapshots before each of the learner's actions, cleared once another seat acts (FR-035). */
  undoStack: HandState[];
  coachingOn: boolean;
  pace: Pace;
}

/** Every tile in a hand state: wall, hands, sets, bonus tiles and unclaimed discards. */
export function tilesOf(s: HandState): TileId[] {
  return [
    ...s.wall.live,
    ...s.wall.loose,
    ...SEATS.flatMap((x) => {
      const p = s.players[x];
      return [
        ...p.concealed,
        ...p.bonus,
        ...p.melds.flatMap((m) => m.tiles),
        ...p.discards.filter((_, i) => !p.taken.includes(i)),
      ];
    }),
  ];
}

const PHASES: readonly HandState['phase'][] = [
  'awaitingDraw',
  'awaitingAction',
  'awaitingClaims',
  'robbingWindow',
  'ended',
];
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrArr = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

/**
 * Whether stored data is a usable hand: the right shape, and exactly the 144 tiles of the set.
 * Anything else is discarded rather than played on (S-3).
 */
export function isHandState(v: unknown): v is HandState {
  if (!isObj(v) || !PHASES.includes(v.phase as HandState['phase'])) return false;
  if (!SEATS.includes(v.turn as never) || !SEATS.includes(v.dealer as never)) return false;
  if (!isRuleSetId(v.ruleSetId)) return false;
  if (!isObj(v.wall) || !isStrArr(v.wall.live) || !isStrArr(v.wall.loose)) return false;
  if (!isObj(v.players) || !Array.isArray(v.history) || !isObj(v.pendingClaims)) return false;
  for (const seat of SEATS) {
    const p = v.players[seat];
    if (!isObj(p) || !isStrArr(p.concealed) || !isStrArr(p.bonus) || !isStrArr(p.discards))
      return false;
    if (!Array.isArray(p.taken) || !Array.isArray(p.melds)) return false;
    if (!p.melds.every((m) => isObj(m) && isStrArr(m.tiles) && typeof m.type === 'string'))
      return false;
  }
  try {
    const tiles = tilesOf(v as unknown as HandState);
    const all = new Set<string>(createTileSet());
    return tiles.length === 144 && new Set(tiles).size === 144 && tiles.every((t) => all.has(t));
  } catch {
    return false;
  }
}

/**
 * A game in progress as saved (S-6): the game at the start of its current hand, plus the
 * learner's tile order. Resuming restarts that hand (US4 scenario 10).
 */
export interface GameSnapshot {
  game: Game;
  handOrder: TileId[];
}
