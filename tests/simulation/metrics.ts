/**
 * Computer-player strength measures for FR-HK-018 (research R8, contract HR-8), run on the same
 * seeds in each rule set:
 * - ready-hand conversion: of the (hand, seat) pairs where the seat at some point holds a ready
 *   hand whose waits include at least one tile that would make a legal win, the share that seat
 *   goes on to win;
 * - draw rate: the share of hands that end with the wall exhausted.
 */
import { SEATS } from '@/domain/tiles';
import type { Seat, TileKindId } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { RuleSet } from '@/engine/rules/types';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import type { HandState } from '@/engine/game/types';

/**
 * The Chinese Classical figures on seeds 1–1000 (baseline.md), pinned by cc-strength.sim.test.ts
 * and used as the bar for Hong Kong (HR-8).
 */
export const CC_BASELINE = { readySeats: 2181, readyWins: 904, draws: 96 };

export interface StrengthMetrics {
  hands: number;
  wins: number;
  draws: number;
  /** (hand, seat) pairs that reached a ready hand with a legal winning wait. */
  readySeats: number;
  /** Of those, how many went on to win the hand. */
  readyWins: number;
  conversion: number;
  drawRate: number;
}

/**
 * Whether one waiting tile would make a legal win. The default accepts every wait, which is
 * right for a rule set with no minimum; a rule set with a minimum passes a check built on
 * `evaluateWin`.
 */
export type WaitIsLegal = (state: HandState, seat: Seat, kind: TileKindId) => boolean;

function isReady(s: HandState, seat: Seat, rules: RuleSet, legal: WaitIsLegal): boolean {
  const p = s.players[seat];
  const a = analyzeHand({ concealed: p.concealed, melds: p.melds }, rules);
  return a.waits?.kinds.some((k) => legal(s, seat, k)) ?? false;
}

export function measureStrength(
  rules: RuleSet,
  seeds: { from: number; to: number },
  legal: WaitIsLegal = () => true,
): StrengthMetrics {
  const m = { hands: 0, wins: 0, draws: 0, readySeats: 0, readyWins: 0 };
  for (let seed = seeds.from; seed <= seeds.to; seed++) {
    const dealer = SEATS[seed % 4] as Seat;
    let s = dealHand({ seed, dealer, roundWind: 'east' }, rules);
    const rng = createRng(deriveSeed(seed, 99));
    const ready = new Set<Seat>();
    for (const seat of SEATS) if (isReady(s, seat, rules, legal)) ready.add(seat);
    for (let steps = 0; s.phase !== 'ended'; steps++) {
      if (steps > 2000) throw new Error(`seed ${seed} did not finish`);
      const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0);
      if (!seat) throw new Error(`seed ${seed}: nobody can act in ${s.phase}`);
      const r = apply(s, beginnerPolicy.choose(s, seat, rules, rng), rules);
      if (!r.ok) throw new Error(`seed ${seed}: an illegal action`);
      s = r.value;
      // Only the acting seat's hand changed shape; check it when it is one tile short.
      if (!ready.has(seat) && s.phase !== 'ended' && isReady(s, seat, rules, legal))
        ready.add(seat);
    }
    m.hands++;
    m.readySeats += ready.size;
    if (s.outcome?.type === 'win') {
      m.wins++;
      if (ready.has(s.outcome.winner)) m.readyWins++;
    } else m.draws++;
  }
  return {
    ...m,
    conversion: m.readySeats === 0 ? 0 : m.readyWins / m.readySeats,
    drawRate: m.draws / m.hands,
  };
}
