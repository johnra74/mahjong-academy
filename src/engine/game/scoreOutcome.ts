/**
 * Scores a won hand from the game state (US5): the winner's best reading (through `evaluateHand`,
 * which builds the scoring context legality also uses), each loser's own score, and the
 * settlement.
 */
import { SEATS } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import type { RuleSet, ScoreBreakdown, Settlement } from '@/engine/rules/types';
import { evaluateHand } from './evaluateWin';
import { seatWindOf } from './seats';
import type { HandState } from './types';

export interface ScoredWin {
  breakdown: ScoreBreakdown;
  settlement: Settlement;
  loserScores: Partial<Record<Seat, number>>;
}

export function scoreWin(s: HandState, rules: RuleSet): ScoredWin | null {
  const o = s.outcome;
  if (o?.type !== 'win') return null;
  const w = s.players[o.winner];
  const { breakdown } = evaluateHand(
    s,
    o.winner,
    o.by,
    w.concealed,
    w.concealed.at(-1) as TileId,
    rules,
    o.from,
  );
  if (!breakdown) return null;

  const loserScores: Partial<Record<Seat, number>> = {};
  for (const seat of SEATS) {
    if (seat === o.winner) continue;
    const p = s.players[seat];
    loserScores[seat] = rules.scoreLoser({
      concealed: p.concealed,
      melds: p.melds,
      bonus: p.bonus,
      seatWind: seatWindOf(seat, s.dealer),
      roundWind: s.roundWind,
    });
  }
  const settlement = rules.settle(
    {
      winner: o.winner,
      dealer: s.dealer,
      winBy: o.by,
      ...(o.from ? { from: o.from } : {}),
      loserScores,
    },
    breakdown,
  );
  return { breakdown, settlement, loserScores };
}
