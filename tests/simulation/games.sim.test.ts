import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { apply } from '@/engine/game/apply';
import { finishHand, nextHand, startGame } from '@/engine/game/game';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import { nextSeat } from '@/engine/game/seats';
import type { Game, HandState } from '@/engine/game/types';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import { endInvariants, invariants } from './invariants';

function playHand(start: HandState, where: string): HandState {
  let s = start;
  const rng = createRng(deriveSeed(s.wall.seed, 77));
  invariants(s);
  for (let steps = 0; s.phase !== 'ended'; steps++) {
    if (steps > 2000) throw new Error(`${where} did not finish`);
    const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0);
    if (!seat) throw new Error(`${where}: nobody can act in ${s.phase}`);
    const r = apply(s, beginnerPolicy.choose(s, seat, rules, rng), rules);
    if (!r.ok) throw new Error(`${where}: an illegal action`);
    s = r.value;
    invariants(s);
  }
  endInvariants(s, rules, where);
  return s;
}

describe('100 simulated full games (SC-007a)', () => {
  it('rotate the deal and the round wind, keep the total, and finish', () => {
    let hands = 0;
    for (let seed = 1; seed <= 100; seed++) {
      let g: Game = startGame({ seed, length: 'full', humanSeat: 'south' }, rules);
      const running = { ...g.scores };
      while (g.status === 'inProgress') {
        const where = `game ${seed} hand ${g.handNumber}`;
        const hand = g.currentHand;
        if (!hand || hand.dealer !== g.dealer || hand.roundWind !== g.roundWind)
          throw new Error(`${where}: the hand does not match the game`);
        const ended = playHand(hand, where);
        const before: Pick<Game, 'dealer' | 'roundWind' | 'dealerPassesInRound'> = g;
        g = finishHand({ ...g, currentHand: ended }, rules);
        const o = ended.outcome;
        if (o?.type === 'win' && o.settlement)
          for (const s of SEATS) running[s] += o.settlement.deltas[s];
        for (const s of SEATS)
          if (g.scores[s] !== running[s]) throw new Error(`${where}: running total of ${s} is off`);
        // CC-ROTATION: the dealer stays after a dealer win or a draw; otherwise the deal passes.
        const stays = o?.type === 'draw' || (o?.type === 'win' && o.winner === before.dealer);
        if (g.status === 'inProgress') {
          const dealer: Seat = stays ? before.dealer : nextSeat(before.dealer);
          if (g.dealer !== dealer) throw new Error(`${where}: wrong next dealer`);
          const roundEnds = !stays && before.dealerPassesInRound === 3;
          const wind = roundEnds ? nextSeat(before.roundWind) : before.roundWind;
          if (g.roundWind !== wind) throw new Error(`${where}: wrong round wind`);
        } else if (stays || before.roundWind !== 'north' || before.dealerPassesInRound !== 3) {
          throw new Error(`${where}: finished early`);
        }
        g = nextHand(g, rules);
        hands++;
      }
      expect(g.results.length).toBeGreaterThanOrEqual(16);
      expect(SEATS.reduce((n, s) => n + g.scores[s], 0)).toBe(4 * rules.startingScore);
    }
    expect(hands).toBeGreaterThanOrEqual(1600);
  }, 600_000);
});
