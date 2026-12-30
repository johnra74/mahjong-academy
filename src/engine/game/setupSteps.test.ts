import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import { chineseClassical } from '../rulesets/chinese-classical';
import { dealHand, dealerDice, setupSteps } from './deal';
import { SETUP_ORDER } from './types';

const opts = { seed: 99, dealer: 'east' as const, roundWind: 'east' as const };

describe('setupSteps', () => {
  it('runs in the Rules Reference order and ends at dealHand', () => {
    const steps = setupSteps(opts, chineseClassical);
    expect(steps.map((s) => s.id)).toEqual(SETUP_ORDER);
    expect(steps.at(-1)?.state).toEqual(dealHand(opts, chineseClassical));
    expect(steps[0]?.state.wall.live).toHaveLength(144);
    for (const s of steps.slice(0, 5))
      expect(SEATS.every((x) => s.state.players[x].concealed.length === 0)).toBe(true);
  });

  it('gives the dealer the highest dealer-choice throw, with no tie', () => {
    for (const dealer of SEATS) {
      const dice = dealerDice({ ...opts, dealer });
      const totals = SEATS.map((s) => dice[s][0] + dice[s][1]);
      const best = Math.max(...totals);
      expect(dice[dealer][0] + dice[dealer][1]).toBe(best);
      expect(totals.filter((t) => t === best)).toHaveLength(1);
      for (const [a, b] of Object.values(dice))
        for (const d of [a, b]) expect(d).toBeGreaterThanOrEqual(1);
    }
  });

  it('records the wall-breaking throw', () => {
    const br = setupSteps(opts, chineseClassical).find((s) => s.id === 'breakWall');
    const [a, b] = br?.dice?.east ?? [0, 0];
    expect(br?.params?.total).toBe(String(a + b));
  });
});
