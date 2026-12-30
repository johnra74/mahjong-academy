/**
 * 1,000 seeded Hong Kong hands with four computer players (HR-6, SC-HK-002), and the
 * computer-player strength under Hong Kong rules on the same seeds as the Chinese Classical
 * baseline (HR-8, FR-HK-018).
 */
import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import type { HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { hongKong as rules } from '@/engine/rulesets/hong-kong';
import { invariants } from './invariants';
import { hkWaitIsLegal } from './hkLegal';
import { CC_BASELINE, measureStrength } from './metrics';

function endCheck(s: HandState, where: string): 'win' | 'draw' {
  const o = s.outcome;
  if (o?.type === 'win') {
    const w = s.players[o.winner];
    if (!analyzeHand({ concealed: w.concealed, melds: w.melds }, rules).complete)
      throw new Error(`${where}: incomplete winning hand`);
    const b = o.breakdown;
    if (!b || !o.settlement) throw new Error(`${where}: win without a score`);
    if (b.unit !== 'faan' || (b.faan ?? 0) < 3 || (b.faan ?? 0) > 10 || !b.meetsMinimum)
      throw new Error(`${where}: a win worth ${b.faan} faan`);
    if (b.lines.some((l) => !l.ruleId.startsWith('HK-')))
      throw new Error(`${where}: a line cites another variant`);
    if (Object.values(o.settlement.deltas).reduce((a, c) => a + c, 0) !== 0)
      throw new Error(`${where}: payments do not sum to 0`);
    return 'win';
  }
  if (o?.type !== 'draw' || o.reason !== 'wallExhausted') throw new Error(`${where}: bad outcome`);
  return 'draw';
}

describe('1,000 simulated Hong Kong hands (HR-6)', () => {
  it('accepts no illegal action and no below-minimum win; every hand ends validly', () => {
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
      outcomes[endCheck(s, `seed ${seed}`)]++;
    }
    expect(outcomes.win + outcomes.draw).toBe(1000);
    expect(outcomes.win).toBeGreaterThan(0);
    console.info(`Hong Kong: ${outcomes.win} wins, ${outcomes.draw} draws in 1,000 hands`);
  }, 300_000);
});

describe('computer players under Hong Kong rules (HR-8, FR-HK-018)', () => {
  it('convert ready hands at least as well as under Chinese Classical, with at most 35% drawn', () => {
    const m = measureStrength(rules, { from: 1, to: 1000 }, hkWaitIsLegal);
    const cc = CC_BASELINE.readyWins / CC_BASELINE.readySeats;
    console.info(
      `Hong Kong: conversion ${(m.conversion * 100).toFixed(1)}% (Chinese Classical ${(cc * 100).toFixed(1)}%), drawn ${(m.drawRate * 100).toFixed(1)}%`,
    );
    expect(m.conversion).toBeGreaterThanOrEqual(cc);
    expect(m.drawRate).toBeLessThanOrEqual(0.35);
  }, 600_000);
});
