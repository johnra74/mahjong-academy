import { describe, expect, it } from 'vitest';
import { tileId } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { dealHand } from '@/engine/game/deal';
import { evaluateWin } from '@/engine/game/evaluateWin';
import type { HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { HK_EXAMPLES } from './fixtures/worked-examples';
import { scoreHkExample } from './fixtureHand';
import { hongKong } from './index';
import { LIMIT_HANDS } from './limitHands';
import { FAAN_TABLE, baseFor, scoreHand } from './scoring';

const sorted = (lines: readonly { ruleId: string; faan?: number }[]) =>
  lines
    .map((l) => ({ ruleId: l.ruleId, faan: l.faan ?? NaN }))
    .sort((a, b) => a.ruleId.localeCompare(b.ruleId) || a.faan - b.faan);

describe('Hong Kong scoring reproduces every worked example (HR-2)', () => {
  for (const ex of HK_EXAMPLES) {
    it(`${ex.id}: ${ex.title}`, () => {
      const { score, complete } = scoreHkExample(ex);
      expect(complete).toBe(true);
      expect(score.unit).toBe('faan');
      expect(sorted(score.lines)).toEqual(sorted(ex.expected.lines));
      expect(score.totalFaan).toBe(ex.expected.totalFaan);
      expect(score.faan).toBe(ex.expected.faan);
      expect(score.limitApplied).toBe(ex.expected.limitApplied);
      expect(score.meetsMinimum).toBe(ex.expected.meetsMinimum);
      expect(score.finalScore).toBe(ex.expected.base);
      expect(score.rawScore).toBe(ex.expected.base);
      expect(score.basePoints).toBe(0);
      expect(score.totalDoubles).toBe(0);
      for (const l of score.lines) expect(l.ruleId).toMatch(/^HK-/);
    });
  }

  it('the faan table is the approved half-spicy table', () => {
    expect(FAAN_TABLE.slice(3)).toEqual([8, 16, 24, 32, 48, 64, 96, 128]);
    expect(baseFor(12)).toBe(128);
  });

  it('an unknown limit hand is an error', () => {
    const ex = scoreHkExample(HK_EXAMPLES[0] as (typeof HK_EXAMPLES)[number]);
    expect(() =>
      scoreHand({
        ...ex.context,
        decomposition: { kind: 'limitHand', limitHandId: 'nope', name: 'Nope' },
      }),
    ).toThrow(/Unknown/);
  });
});

describe('evaluateWin under Hong Kong rules is fast enough (HR-9)', () => {
  /** A pure-suit hand with many readings: 1112223334445 + 5 of Dots. */
  const kinds = [
    'dot-1',
    'dot-1',
    'dot-1',
    'dot-2',
    'dot-2',
    'dot-2',
    'dot-3',
    'dot-3',
    'dot-3',
    'dot-4',
    'dot-4',
    'dot-4',
    'dot-5',
    'dot-5',
  ] as TileKindId[];
  const used: Record<string, number> = {};
  const tiles: TileId[] = kinds.map((k) => {
    const n = used[k] ?? 0;
    used[k] = n + 1;
    return tileId(k, n);
  });

  it('takes at most 10 ms, and at most 1 ms per reading (median of 20 runs)', () => {
    const base = dealHand({ seed: 7, dealer: 'east', roundWind: 'east' }, hongKong);
    const state: HandState = {
      ...base,
      players: {
        ...base.players,
        south: { ...base.players.south, concealed: tiles.slice(0, 13), melds: [] },
      },
    };
    const readings = analyzeHand({ concealed: tiles, melds: [] }, { limitHands: LIMIT_HANDS })
      .decompositions.length;
    expect(readings).toBeGreaterThan(3);
    const times: number[] = [];
    for (let i = 0; i < 20; i++) {
      const t0 = performance.now();
      const e = evaluateWin(state, 'south', 'discard', tiles[13] as TileId, hongKong);
      times.push(performance.now() - t0);
      expect(e.complete).toBe(true);
    }
    times.sort((a, b) => a - b);
    const median = times[10] as number;
    expect(median).toBeLessThanOrEqual(10);
    expect(median / readings).toBeLessThanOrEqual(1);
  });
});
