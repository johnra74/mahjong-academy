import { describe, expect, it } from 'vitest';
import { chineseClassical } from './index';

describe('chineseClassical rule set', () => {
  it('has the settled claim rules', () => {
    expect(chineseClassical.claimPriority).toEqual(['win', 'pung', 'kong', 'chow']);
    expect(chineseClassical.chowFromPreviousSeatOnly).toBe(true);
    expect(chineseClassical.limitHands.map((l) => l.id)).toEqual([
      'thirteenOrphans',
      'fourKongs',
      'allHonours',
      'nineGates',
    ]);
  });

  it('has the setup decisions (Rules Reference v0.2)', () => {
    expect(chineseClassical.deadWallSize).toBe(14);
    expect(chineseClassical.allowRobbingKong).toBe(true);
  });

  it('has the scoring decisions (Rules Reference v1.0)', () => {
    expect(chineseClassical.startingScore).toBe(2000);
    expect(chineseClassical.limit).toBe(1000);
  });

  it('keeps the deal with East after an East win or a draw, and passes it otherwise (CC-ROTATION, examples 36 and 37)', () => {
    const r = chineseClassical.dealerRotation;
    expect(r('east', { type: 'win', winner: 'east' })).toBe('dealerStays');
    expect(r('east', { type: 'draw' })).toBe('dealerStays');
    expect(r('east', { type: 'win', winner: 'west' })).toBe('dealPasses');
    expect(r('north', { type: 'win', winner: 'west' })).toBe('dealPasses');
  });
});
