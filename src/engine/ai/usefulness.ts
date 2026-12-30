/**
 * How useful each tile in a hand is (research R7), for the computer players' discards and the
 * coach's advice. Higher is more useful. The bands, lowest first:
 *   dead (every other copy visible) < isolated honor < isolated terminal < isolated simple
 *   < part of a partial set (pair, two in a row, a gap) < part of a complete set.
 */
import { getKind, kindIndex, kindOf, toCounts } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';

export type UsefulnessReason =
  'dead' | 'isolatedHonor' | 'isolatedTerminal' | 'isolatedSimple' | 'partial' | 'complete';

export interface TileUsefulness {
  tile: TileId;
  usefulness: number;
  reason: UsefulnessReason;
}

const SCORE: Record<UsefulnessReason, number> = {
  dead: 0,
  isolatedHonor: 1,
  isolatedTerminal: 2,
  isolatedSimple: 3,
  partial: 6,
  complete: 10,
};

function neighbours(kind: TileKindId, counts: readonly number[]) {
  const k = getKind(kind);
  const i = kindIndex(kind);
  const at = (d: number) => {
    if (k.category !== 'suit') return 0;
    const r = k.rank + d;
    return r >= 1 && r <= 9 ? (counts[i + d] ?? 0) : 0;
  };
  return { k, same: counts[i] ?? 0, at };
}

function reasonFor(
  kind: TileKindId,
  counts: readonly number[],
  seen: readonly number[],
): UsefulnessReason {
  const { k, same, at } = neighbours(kind, counts);
  const chow =
    k.category === 'suit' && ((at(-2) && at(-1)) || (at(-1) && at(1)) || (at(1) && at(2)));
  if (same >= 3 || chow) return 'complete';
  if (same === 2 || at(-1) || at(1) || at(-2) || at(2)) return 'partial';
  if ((seen[kindIndex(kind)] ?? 0) >= 4) return 'dead';
  if (k.category !== 'suit') return 'isolatedHonor';
  return k.rank === 1 || k.rank === 9 ? 'isolatedTerminal' : 'isolatedSimple';
}

/**
 * Usefulness of each concealed tile. `visible` is every tile the player can see elsewhere
 * (discards, exposed sets); with the hand, it tells which tiles are dead.
 */
export function tileUsefulness(
  hand: readonly TileId[],
  visible: readonly (TileId | TileKindId)[] = [],
): TileUsefulness[] {
  const counts = toCounts(hand);
  const seen = toCounts([...hand, ...visible]);
  return hand.map((tile) => {
    const reason = reasonFor(kindOf(tile), counts, seen);
    // Within a band, live copies break ties: a tile others still might discard is worth more.
    const live = 4 - Math.min(4, seen[kindIndex(kindOf(tile))] ?? 0);
    return { tile, usefulness: SCORE[reason] + live / 10, reason };
  });
}
