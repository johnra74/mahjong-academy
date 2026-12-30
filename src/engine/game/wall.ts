/**
 * The wall (Rules Reference CC-SETUP-WALL): 144 tiles in four sides of 18 stacks, 2 high. The wall
 * is broken by dice; tiles are drawn from the break, and the dead wall of loose tiles sits just
 * behind it. The dead wall is topped up from the live wall after each loose tile (a T096 decision).
 */
import { SEATS, createTileSet } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import type { RuleSet } from '@/engine/rules/types';
import { createRng, shuffle } from './rng';
import type { Rng } from './rng';
import type { Wall } from './types';

export const STACKS_PER_SIDE = 18;
const STACKS = STACKS_PER_SIDE * 4;

/** The shuffled tiles in stack order around the square (stack n is tiles 2n and 2n + 1). */
export function shuffledTiles(rng: Rng): TileId[] {
  return shuffle(createTileSet(), rng);
}

export const throwDice = (rng: Rng): [number, number] => [
  1 + Math.floor(rng() * 6),
  1 + Math.floor(rng() * 6),
];

/**
 * Where the wall is broken, as a stack index. The dice total picks the side (counting the dealer's
 * side as 1, counter-clockwise), and the same total of stacks is counted along that side.
 */
export function breakStack(total: number, dealerSide: number): number {
  const side = (dealerSide + total - 1) % 4;
  return (side * STACKS_PER_SIDE + total) % STACKS;
}

/** Splits the square at the break: the live wall starts there; the dead wall is the last stacks. */
export function breakWall(
  tiles: readonly TileId[],
  stack: number,
  rules: RuleSet,
  seed: number,
): Wall {
  const start = stack * 2;
  const ordered = [...tiles.slice(start), ...tiles.slice(0, start)];
  const dead = rules.deadWallSize;
  return {
    live: ordered.slice(0, ordered.length - dead),
    loose: ordered.slice(ordered.length - dead),
    seed,
  };
}

/** The wall for a hand: shuffled from the seed, then broken where East's dice say. */
export function buildWall(seed: number, rules: RuleSet, dealer: Seat): Wall {
  const rng = createRng(seed);
  const tiles = shuffledTiles(rng);
  const [a, b] = throwDice(rng);
  return breakWall(tiles, breakStack(a + b, SEATS.indexOf(dealer)), rules, seed);
}

export function liveCount(w: Wall): number {
  return Math.max(0, w.live.length);
}

/** Draws from the live wall. Returns undefined when it is empty. */
export function drawLive(w: Wall): { tile: TileId; wall: Wall } | undefined {
  const [tile, ...rest] = w.live;
  return tile === undefined ? undefined : { tile, wall: { ...w, live: rest } };
}

/**
 * Draws a loose tile, then tops the dead wall up with the last live tile (CC-KONG-REPLACEMENT,
 * CC-SETUP-BONUS-REPLACE). Returns undefined when no loose tile is left.
 */
export function drawLoose(w: Wall): { tile: TileId; wall: Wall } | undefined {
  const tile = w.loose[w.loose.length - 1];
  if (tile === undefined) return undefined;
  let loose = w.loose.slice(0, -1);
  let live = w.live;
  const last = live[live.length - 1];
  if (last !== undefined) {
    live = live.slice(0, -1);
    loose = [last, ...loose];
  }
  return { tile, wall: { ...w, live, loose } };
}
