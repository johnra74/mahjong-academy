import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import { endInvariants, invariants } from './invariants';

describe('1,000 simulated hands (SC-008)', () => {
  it('every hand ends in a valid win or a wall-exhausted draw', () => {
    const outcomes = { win: 0, draw: 0 };
    for (let seed = 1; seed <= 1000; seed++) {
      const dealer = SEATS[seed % 4] as Seat;
      let s = dealHand({ seed, dealer, roundWind: 'east' }, rules);
      const rng = createRng(deriveSeed(seed, 99));
      invariants(s);
      for (let steps = 0; s.phase !== 'ended'; steps++) {
        if (steps > 2000) throw new Error(`seed ${seed} did not finish`);
        const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0);
        if (!seat) throw new Error(`seed ${seed}: nobody can act in ${s.phase}`);
        const action = beginnerPolicy.choose(s, seat, rules, rng);
        const r = apply(s, action, rules);
        if (!r.ok) throw new Error(`seed ${seed}: policy chose an illegal ${action.type}`);
        s = r.value;
        invariants(s);
      }
      outcomes[endInvariants(s, rules, `seed ${seed}`)]++;
    }
    expect(outcomes.win + outcomes.draw).toBe(1000);
    expect(outcomes.win).toBeGreaterThan(0);
  }, 120_000);
});
