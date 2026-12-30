/** Who pays whom after a win (Rules Reference "Settlement", contract R-6). */
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { Payment, ScoreBreakdown, Settlement, WinContext } from '@/engine/rules/types';

/**
 * Every loser pays the winner the winner's score (CC-SETTLE-WINNER); then each pair of losers
 * settles the difference between their scores (CC-SETTLE-LOSERS). Every payment to or from the
 * dealer is doubled (CC-SETTLE-DEALER-DOUBLE). The deltas always sum to 0.
 */
export function settle(win: WinContext, winnerScore: ScoreBreakdown): Settlement {
  const factor = (a: Seat, b: Seat) => (a === win.dealer || b === win.dealer ? 2 : 1);
  const payments: Payment[] = [];
  const losers = SEATS.filter((s) => s !== win.winner);
  for (const l of losers) {
    payments.push({
      from: l,
      to: win.winner,
      amount: winnerScore.finalScore * factor(l, win.winner),
    });
  }
  for (let i = 0; i < losers.length; i++) {
    for (let j = i + 1; j < losers.length; j++) {
      const a = losers[i] as Seat;
      const b = losers[j] as Seat;
      const sa = win.loserScores[a] ?? 0;
      const sb = win.loserScores[b] ?? 0;
      if (sa === sb) continue;
      const [hi, lo] = sa > sb ? [a, b] : [b, a];
      payments.push({ from: lo, to: hi, amount: Math.abs(sa - sb) * factor(a, b) });
    }
  }
  const deltas = { east: 0, south: 0, west: 0, north: 0 } as Record<Seat, number>;
  for (const p of payments) {
    deltas[p.from] -= p.amount;
    deltas[p.to] += p.amount;
  }
  return { payments, deltas };
}
