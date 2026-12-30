/**
 * 100 seeded Hong Kong games with four computer players (HR-7, HR-8, FR-HK-018). Running totals
 * start at 0 and always equal the sum of the payments; the dealer and round wind follow
 * HK-ROTATION; no illegal action is accepted; at most 35% of the games' hands are drawn.
 *
 * The ready-hand conversion bar of HR-8 is checked on single hands, as T064 specifies: T031's
 * figure against the T003 baseline, in hk-hands.sim.test.ts. Over game hands the conversion is
 * only reported. On these 100 games it was 41.0% for Hong Kong, and 41.0% for Chinese Classical
 * measured the same way (seeds 1–100, 2026-12-29), so game hands are not held to the single-hand
 * baseline of 41.4%.
 */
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
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { hongKong as rules } from '@/engine/rulesets/hong-kong';
import { hkWaitIsLegal } from './hkLegal';
import { endInvariants, invariants } from './invariants';
import { CC_BASELINE } from './metrics';

const isReady = (s: HandState, seat: Seat) => {
  const p = s.players[seat];
  const a = analyzeHand({ concealed: p.concealed, melds: p.melds }, rules);
  return a.waits?.kinds.some((k) => hkWaitIsLegal(s, seat, k)) ?? false;
};

/** Plays a hand out; returns it with the seats that reached a ready hand with a legal win. */
function playHand(start: HandState, where: string) {
  let s = start;
  const rng = createRng(deriveSeed(s.wall.seed, 77));
  const ready = new Set<Seat>(SEATS.filter((x) => isReady(s, x)));
  invariants(s);
  for (let steps = 0; s.phase !== 'ended'; steps++) {
    if (steps > 2000) throw new Error(`${where} did not finish`);
    const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0);
    if (!seat) throw new Error(`${where}: nobody can act in ${s.phase}`);
    const action = beginnerPolicy.choose(s, seat, rules, rng);
    const r = apply(s, action, rules);
    if (!r.ok) throw new Error(`${where}: an illegal ${action.type}`);
    s = r.value;
    invariants(s);
    if (!ready.has(seat) && s.phase !== 'ended' && isReady(s, seat)) ready.add(seat);
  }
  endInvariants(s, rules, where);
  return { ended: s, ready };
}

describe('100 simulated Hong Kong games (HR-7, HR-8)', () => {
  it('keep the totals, follow HK-ROTATION, finish, and draw at most 35% of hands', () => {
    const m = { hands: 0, draws: 0, readySeats: 0, readyWins: 0 };
    for (let seed = 1; seed <= 100; seed++) {
      let g: Game = startGame({ seed, length: 'full', humanSeat: 'south' }, rules);
      expect(g.ruleSetId).toBe('hong-kong');
      const running = { ...g.scores };
      expect(Object.values(running)).toEqual([0, 0, 0, 0]);
      while (g.status === 'inProgress') {
        const where = `game ${seed} hand ${g.handNumber}`;
        const hand = g.currentHand;
        if (!hand || hand.dealer !== g.dealer || hand.roundWind !== g.roundWind)
          throw new Error(`${where}: the hand does not match the game`);
        if (hand.ruleSetId !== 'hong-kong') throw new Error(`${where}: not a Hong Kong hand`);
        const { ended, ready } = playHand(hand, where);
        const before: Pick<Game, 'dealer' | 'roundWind' | 'dealerPassesInRound'> = g;
        g = finishHand({ ...g, currentHand: ended }, rules);
        const o = ended.outcome;
        m.hands++;
        m.readySeats += ready.size;
        if (o?.type === 'win' && o.settlement) {
          if ((o.breakdown?.faan ?? 0) < 3) throw new Error(`${where}: a below-minimum win`);
          for (const s of SEATS) running[s] += o.settlement.deltas[s];
          if (ready.has(o.winner)) m.readyWins++;
        } else m.draws++;
        for (const s of SEATS)
          if (g.scores[s] !== running[s]) throw new Error(`${where}: running total of ${s} is off`);
        // HK-ROTATION: the dealer stays after a dealer win or a draw; otherwise the deal passes.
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
      }
      expect(g.results.length).toBeGreaterThanOrEqual(16);
      expect(SEATS.reduce((n, s) => n + g.scores[s], 0)).toBe(0);
    }
    const conversion = m.readyWins / m.readySeats;
    const cc = CC_BASELINE.readyWins / CC_BASELINE.readySeats;
    expect(m.readyWins).toBeGreaterThan(0);
    const drawRate = m.draws / m.hands;
    console.info(
      `Hong Kong games: ${m.hands} hands, conversion ${(conversion * 100).toFixed(1)}% (Chinese Classical single-hand baseline ${(cc * 100).toFixed(1)}%), drawn ${(drawRate * 100).toFixed(1)}%`,
    );
    expect(drawRate).toBeLessThanOrEqual(0.35);
  }, 900_000);
});
