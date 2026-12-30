import { SEATS } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';
import { heldCount } from '@/engine/game/apply';
import type { HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { RuleSet } from '@/engine/rules/types';

/** Hand invariants (T126). Throws rather than using expect, so long loops stay fast. */
export function invariants(s: HandState): void {
  const all: TileId[] = [...s.wall.live, ...s.wall.loose];
  for (const seat of SEATS) {
    const p = s.players[seat];
    all.push(...p.concealed, ...p.bonus, ...p.melds.flatMap((m) => m.tiles));
    all.push(...p.discards.filter((_, i) => !p.taken.includes(i)));
    if (s.phase !== 'ended') {
      const { tiles, kongs } = heldCount(s, seat);
      const extra = s.phase === 'awaitingAction' && s.turn === seat ? 1 : 0;
      if (tiles !== 13 + kongs + extra) throw new Error(`${seat} holds ${tiles} in ${s.phase}`);
    }
  }
  if (all.length !== 144 || new Set(all).size !== 144) throw new Error(`tile count ${all.length}`);
}

/** Checks a finished hand: a complete, scored and balanced win, or a wall-exhausted draw. */
export function endInvariants(s: HandState, rules: RuleSet, where: string): 'win' | 'draw' {
  const o = s.outcome;
  if (o?.type === 'win') {
    const w = s.players[o.winner];
    if (!analyzeHand({ concealed: w.concealed, melds: w.melds }, rules).complete)
      throw new Error(`${where}: incomplete winning hand`);
    // Every win is scored and settled; payments only move points (US5).
    if (!o.breakdown || !o.settlement) throw new Error(`${where}: win without a score`);
    // Chinese Classical scores 20 to 1,000 points; Hong Kong 3 to 10 faan, paying 8 to 128.
    const b = o.breakdown;
    const [low, high] = rules.scoringUnit === 'faan' ? [8, 128] : [20, 1000];
    if (b.finalScore < low || b.finalScore > high)
      throw new Error(`${where}: score ${b.finalScore} out of range`);
    if (rules.scoringUnit === 'faan' && ((b.faan ?? 0) < rules.minimumToWin || !b.meetsMinimum))
      throw new Error(`${where}: a win worth ${b.faan} faan`);
    if (Object.values(o.settlement.deltas).reduce((a, b) => a + b, 0) !== 0)
      throw new Error(`${where}: settlement does not sum to 0`);
    return 'win';
  }
  if (o?.type !== 'draw' || o.reason !== 'wallExhausted') throw new Error(`${where}: bad outcome`);
  return 'draw';
}
