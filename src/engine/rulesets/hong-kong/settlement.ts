/** Who pays whom after a Hong Kong win (docs/rules/hong-kong.md "Payment", v1.0). */
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { Payment, ScoreBreakdown, Settlement, WinContext } from '@/engine/rules/types';

/**
 * Half-shooter (D4). On a discard (HK-PAY-DISCARD) or a robbed Kong (HK-PAY-ROBBING-KONG) the
 * player who gave the winning tile pays 2 × base and each other loser 1 × base; on a self-draw
 * (HK-PAY-SELF-DRAW) all three pay 2 × base. There is no dealer bonus (D11) and the losers don't
 * settle with each other. The deltas always sum to 0.
 */
export function settle(win: WinContext, winnerScore: ScoreBreakdown): Settlement {
  const base = winnerScore.finalScore;
  const losers = SEATS.filter((s) => s !== win.winner);
  const shooter = win.winBy === 'selfDraw' ? undefined : win.from;
  if (win.winBy !== 'selfDraw' && (!shooter || shooter === win.winner))
    throw new Error('A win on a discard or a robbed Kong needs the seat that gave the tile');
  const order = shooter ? [shooter, ...losers.filter((s) => s !== shooter)] : losers;
  const payments: Payment[] = order.map((from) => ({
    from,
    to: win.winner,
    amount: shooter === undefined || from === shooter ? 2 * base : base,
  }));
  const deltas = { east: 0, south: 0, west: 0, north: 0 } as Record<Seat, number>;
  for (const p of payments) {
    deltas[p.from] -= p.amount;
    deltas[p.to] += p.amount;
  }
  return { payments, deltas };
}
