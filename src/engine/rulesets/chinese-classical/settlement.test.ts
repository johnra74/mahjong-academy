import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { ScoreBreakdown } from '@/engine/rules/types';
import { scoreExample } from './fixtureHand';
import { SCORING_EXAMPLES } from './fixtures/scoring-examples';
import { chineseClassical as rules } from './index';

const breakdown = (finalScore: number) => ({ finalScore }) as ScoreBreakdown;
const seat = fc.constantFrom(...SEATS);

describe('settlement (contract R-6)', () => {
  it('matches the settlement of every worked example', () => {
    for (const ex of SCORING_EXAMPLES) {
      const r = scoreExample(ex);
      const s = rules.settle(
        { winner: ex.seatWind, dealer: 'east', winBy: ex.winBy, loserScores: r.loserScores },
        r.score,
      );
      expect(s, ex.id).toEqual(ex.expected.settlement);
    }
  });

  it('always sums to zero, doubles every payment to or from the dealer, and settles losers’ differences', () => {
    fc.assert(
      fc.property(
        seat,
        seat,
        fc.integer({ min: 20, max: 1000 }),
        fc.tuple(fc.nat(1000), fc.nat(1000), fc.nat(1000), fc.nat(1000)),
        (winner, dealer, score, raw) => {
          const loserScores = Object.fromEntries(
            SEATS.filter((x) => x !== winner).map((x) => [x, raw[SEATS.indexOf(x)] ?? 0]),
          ) as Partial<Record<Seat, number>>;
          const s = rules.settle(
            { winner, dealer, winBy: 'discard', loserScores },
            breakdown(score),
          );
          expect(Object.values(s.deltas).reduce((a, b) => a + b, 0)).toBe(0);
          for (const p of s.payments) {
            const base =
              p.to === winner
                ? score
                : Math.abs((loserScores[p.from] ?? 0) - (loserScores[p.to] ?? 0));
            expect(p.amount).toBe(base * (p.from === dealer || p.to === dealer ? 2 : 1));
            expect(p.from).not.toBe(winner);
          }
          const winnerGets = SEATS.filter((x) => x !== winner).reduce(
            (n, x) => n + score * (x === dealer || winner === dealer ? 2 : 1),
            0,
          );
          expect(s.deltas[winner]).toBe(winnerGets);
        },
      ),
    );
  });

  it('makes no payment between losers with equal scores', () => {
    const s = rules.settle(
      {
        winner: 'south',
        dealer: 'east',
        winBy: 'selfDraw',
        loserScores: { east: 8, west: 8, north: 8 },
      },
      breakdown(40),
    );
    expect(s.payments).toHaveLength(3);
    expect(s.deltas).toEqual({ east: -80, south: 160, west: -40, north: -40 });
  });
});
