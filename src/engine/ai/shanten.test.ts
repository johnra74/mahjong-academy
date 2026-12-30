import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { TILE_KINDS, parseShorthand as h } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { shanten } from './shanten';

const PLAYABLE = TILE_KINDS.filter((k) => k.category !== 'bonus').map((k) => k.id);

/** The original whole-hand search, kept as an oracle for the per-suit version. */
function reference(concealed: TileKindId[], meldCount: number): number {
  const counts = PLAYABLE.map((k) => concealed.filter((t) => t === k).length);
  const needed = 4 - meldCount;
  let best = 8;
  const isSuit = (i: number) => i < 27;
  const rank = (i: number) => (i % 9) + 1;
  const search = (i: number, sets: number, partials: number, pair: boolean): void => {
    while (i < counts.length && (counts[i] ?? 0) === 0) i++;
    if (i >= counts.length) {
      const p = Math.min(partials, needed - sets);
      best = Math.min(best, 2 * (needed - sets) - p - (pair ? 1 : 0));
      return;
    }
    const c = (j: number) => counts[j] ?? 0;
    const sub = (js: number[], d: number) => js.forEach((j) => (counts[j] = c(j) + d));
    const run = (o: number) => isSuit(i) && rank(i) + o <= 9 && c(i + o) > 0;
    if (c(i) >= 3 && sets < needed) {
      sub([i, i, i], -1);
      search(i, sets + 1, partials, pair);
      sub([i, i, i], 1);
    }
    if (run(1) && run(2) && sets < needed) {
      sub([i, i + 1, i + 2], -1);
      search(i, sets + 1, partials, pair);
      sub([i, i + 1, i + 2], 1);
    }
    if (c(i) >= 2) {
      sub([i, i], -1);
      if (!pair) search(i, sets, partials, true);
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
  search(0, 0, 0, false);
  return best;
}

const handArb = (size: number) =>
  fc.shuffledSubarray(
    PLAYABLE.flatMap((k) => [k, k, k, k]),
    { minLength: size, maxLength: size },
  );

describe('shanten', () => {
  it('knows complete, ready and far-off hands', () => {
    expect(shanten(h('c1 c2 c3 b4 b5 b6 d7 d8 d9 E E E Rd Rd'), 0)).toBe(-1);
    expect(shanten(h('c1 c2 c3 b4 b5 b6 d7 d8 d9 E E E Rd'), 0)).toBe(0);
    expect(shanten(h('c1 c4 c7 b2 b5 b8 d3 d6 d9 E S W N'), 0)).toBe(8);
    expect(shanten(h('c1 c2 c3 Rd'), 3)).toBe(0);
  });

  it('agrees with the whole-hand search on random hands', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3 }), fc.boolean(), (melds, extra) =>
        fc.assert(
          fc.property(handArb(13 - 3 * melds + (extra ? 1 : 0)), (hand) => {
            expect(shanten(hand, melds)).toBe(reference(hand, melds));
          }),
          { numRuns: 25 },
        ),
      ),
      { numRuns: 12 },
    );
  });

  it('agrees on dense one-suit hands, where sets and partials compete', () => {
    const suit = PLAYABLE.slice(0, 9).flatMap((k) => [k, k, k, k]);
    fc.assert(
      fc.property(fc.shuffledSubarray(suit, { minLength: 14, maxLength: 14 }), (hand) => {
        expect(shanten(hand, 0)).toBe(reference(hand, 0));
        expect(shanten(hand.slice(0, 13), 0)).toBe(reference(hand.slice(0, 13), 0));
      }),
      { numRuns: 30 },
    );
  }, 30_000);
});
