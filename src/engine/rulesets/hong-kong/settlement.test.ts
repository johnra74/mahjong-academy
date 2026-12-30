import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { HK_EXAMPLES } from './fixtures/worked-examples';
import { scoreHkExample } from './fixtureHand';
import { hongKong } from './index';
import { dealerRotation } from './rotation';

const sum = (d: Record<Seat, number>) => SEATS.reduce((n, s) => n + d[s], 0);

describe('Hong Kong half-shooter payment (HR-5)', () => {
  for (const ex of HK_EXAMPLES) {
    const expected = ex.expected.settlement;
    if (!expected) continue;
    it(`${ex.id}: ${ex.winBy} payments`, () => {
      const { score } = scoreHkExample(ex);
      const s = hongKong.settle(
        {
          winner: ex.seatWind,
          dealer: 'east',
          winBy: ex.winBy,
          ...(ex.from ? { from: ex.from } : {}),
          loserScores: {},
        },
        score,
      );
      expect(s.payments).toEqual(expected.payments);
      expect(s.deltas).toEqual(expected.deltas);
      expect(sum(s.deltas)).toBe(0);
      const base = score.finalScore;
      for (const p of s.payments) {
        const double = ex.winBy === 'selfDraw' || p.from === ex.from;
        expect(p.amount).toBe(double ? 2 * base : base);
      }
    });
  }

  it('covers a discard win, a self-draw and robbing a Kong', () => {
    const kinds = new Set(HK_EXAMPLES.filter((e) => e.expected.settlement).map((e) => e.winBy));
    expect([...kinds].sort()).toEqual(['discard', 'robbingKong', 'selfDraw']);
  });

  it('has no dealer bonus: the dealer pays like anyone else', () => {
    const score = scoreHkExample(HK_EXAMPLES[0] as (typeof HK_EXAMPLES)[number]).score;
    const asDealer = hongKong.settle(
      { winner: 'south', dealer: 'west', winBy: 'discard', from: 'west', loserScores: {} },
      score,
    );
    const notDealer = hongKong.settle(
      { winner: 'south', dealer: 'north', winBy: 'discard', from: 'west', loserScores: {} },
      score,
    );
    expect(asDealer).toEqual(notDealer);
  });

  it('refuses a discard win without the seat that gave the tile', () => {
    const score = scoreHkExample(HK_EXAMPLES[0] as (typeof HK_EXAMPLES)[number]).score;
    expect(() =>
      hongKong.settle(
        { winner: 'south', dealer: 'east', winBy: 'discard', loserScores: {} },
        score,
      ),
    ).toThrow();
    expect(
      hongKong.scoreLoser({
        concealed: [],
        melds: [],
        bonus: [],
        seatWind: 'east',
        roundWind: 'east',
      }),
    ).toBe(0);
  });
});

describe('Hong Kong rotation (HK-ROTATION, examples 35–37)', () => {
  it('HK-EX-35: the dealer keeps the deal after winning', () => {
    expect(dealerRotation('east', { type: 'win', winner: 'east' })).toBe('dealerStays');
  });
  it('HK-EX-36: the dealer keeps the deal after a drawn hand', () => {
    expect(dealerRotation('east', { type: 'draw' })).toBe('dealerStays');
  });
  it('HK-EX-37: the deal passes when anyone else wins', () => {
    expect(dealerRotation('east', { type: 'win', winner: 'south' })).toBe('dealPasses');
    expect(dealerRotation('south', { type: 'win', winner: 'east' })).toBe('dealPasses');
  });
});
