/**
 * Shanten: how many tiles a hand is from being ready (0 = ready, -1 = complete), for standard
 * four-sets-and-a-pair hands. Used by the computer players to judge claims (research R7) and by
 * the coach to rank discards (US6).
 *
 * Each suit (and the honors) is searched on its own, since sets never cross suits, and the
 * results are cached: a draw or discard changes one suit, so the other three are reused.
 */
import { PLAYABLE_KIND_COUNT, toCounts } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';

/** [sets, partials, pair] reachable in one group; only the best partials per (sets, pair). */
type Outcome = readonly [sets: number, partials: number, pair: 0 | 1];

/** Kind index ranges: Characters, Bamboo, Dots (9 each, runs allowed), then the 7 honors. */
const GROUPS: readonly { start: number; size: number; runs: boolean }[] = [
  { start: 0, size: 9, runs: true },
  { start: 9, size: 9, runs: true },
  { start: 18, size: 9, runs: true },
  { start: 27, size: PLAYABLE_KIND_COUNT - 27, runs: false },
];

const CACHE_LIMIT = 20_000;
const cache = new Map<string, Outcome[]>();

function outcomes(counts: number[], runs: boolean): Outcome[] {
  const key = `${runs ? 's' : 'h'}${counts.join('')}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // best[pair][sets] = most partials seen.
  const best: number[][] = [[], []];
  const n = counts.length;
  const search = (i: number, sets: number, partials: number, pair: 0 | 1): void => {
    while (i < n && (counts[i] ?? 0) === 0) i++;
    if (i >= n) {
      const row = best[pair] as number[];
      row[sets] = Math.max(row[sets] ?? -1, partials);
      return;
    }
    const c = (j: number) => counts[j] ?? 0;
    const sub = (js: number[], d: number) => js.forEach((j) => (counts[j] = c(j) + d));
    const run = (o: number) => runs && i + o < n && c(i + o) > 0;
    if (c(i) >= 3) {
      sub([i, i, i], -1);
      search(i, sets + 1, partials, pair);
      sub([i, i, i], 1);
    }
    if (run(1) && run(2)) {
      sub([i, i + 1, i + 2], -1);
      search(i, sets + 1, partials, pair);
      sub([i, i + 1, i + 2], 1);
    }
    if (c(i) >= 2) {
      sub([i, i], -1);
      if (!pair) search(i, sets, partials, 1);
      search(i, sets, partials + 1, pair);
      sub([i, i], 1);
    }
    if (run(1)) {
      sub([i, i + 1], -1);
      search(i, sets, partials + 1, pair);
      sub([i, i + 1], 1);
    }
    if (run(2)) {
      sub([i, i + 2], -1);
      search(i, sets, partials + 1, pair);
      sub([i, i + 2], 1);
    }
    sub([i], -1);
    search(i, sets, partials, pair);
    sub([i], 1);
  };
  search(0, 0, 0, 0);
  const out: Outcome[] = [];
  for (const pair of [0, 1] as const)
    (best[pair] as number[]).forEach((p, sets) => {
      // Keep only outcomes no other outcome with as many sets matches on partials.
      const beaten = (best[pair] as number[]).some((q, s2) => s2 > sets && q >= p);
      if (p !== undefined && !beaten) out.push([sets, p, pair]);
    });
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(key, out);
  return out;
}

export function shanten(concealed: readonly (TileId | TileKindId)[], meldCount: number): number {
  const counts = toCounts(concealed).slice(0, PLAYABLE_KIND_COUNT);
  const needed = 4 - meldCount;
  const groups = GROUPS.map((g) => outcomes(counts.slice(g.start, g.start + g.size), g.runs));
  let best = 8;
  const combine = (gi: number, sets: number, partials: number, pair: 0 | 1): void => {
    const options = groups[gi];
    if (!options) {
      const s = Math.min(sets, needed);
      // 8 − 2·sets − partials − pair, counting exposed melds as sets.
      best = Math.min(best, 2 * (needed - s) - Math.min(partials, needed - s) - pair);
      return;
    }
    for (const [s, p, q] of options) {
      if (q && pair) continue;
      combine(gi + 1, sets + s, partials + p, pair || q);
    }
  };
  combine(0, 0, 0, 0);
  return best;
}
