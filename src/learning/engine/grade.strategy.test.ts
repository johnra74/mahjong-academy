import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import { h } from '../content/helpers';
import type { ChooseDiscardExercise, ClaimDecisionExercise } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import './graders';

const discardItem = (
  hand: string,
  extra: Partial<ChooseDiscardExercise> = {},
): ChooseDiscardExercise => ({
  kind: 'chooseDiscard',
  prompt: 'Which tile would you discard?',
  hints: ['Look for a tile that is not connected to anything.'],
  hand: h(hand),
  ...extra,
});
const pick = (item: ChooseDiscardExercise, tile: string) =>
  grade(item, { kind: 'chooseDiscard', tile: h(tile)[0] as never });
const text = (r: { feedback: Parameters<typeof renderExplanation>[0][] }) =>
  r.feedback.map(renderExplanation).join(' ');

// The brief's example (US6 scenario 1).
const BRIEF = discardItem('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W b9 d5');

describe('chooseDiscard grader (T164)', () => {
  it('accepts the top-ranked tile and says why, comparing it with the next best', () => {
    const r = pick(BRIEF, 'b9');
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(/^Good choice\. The Nine of Bamboo is the better discard/);
    expect(text(r)).toMatch(/Five of Dots/);
    expect(answerKey(BRIEF)).toEqual(h('b9'));
  });

  it('rejects a more useful tile, comparing the chosen tile with the recommended one', () => {
    const r = pick(BRIEF, 'd5');
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(
      /^Keep the Five of Dots for now\. The Nine of Bamboo is the better discard: an isolated Nine of Bamboo can only join a Chow as 7-8-9, while your Five of Dots is on its own but fits three different Chows/,
    );
    expect(text(r)).toMatch(/Try another tile\.$/);
    expect(r.revealed).toEqual({ best: h('b9') });
    // The learner can try again: grading is stateless, and the right tile is still right.
    expect(pick(BRIEF, 'b9').correct).toBe(true);
  });

  it('accepts any tile tied with the recommendation', () => {
    const item = discardItem('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 d5 d6 E S');
    expect(answerKey(item)).toEqual(h('E S'));
    expect(pick(item, 'E').correct).toBe(true);
    expect(pick(item, 'S').correct).toBe(true);
    expect(text(pick(item, 'S'))).toMatch(/^Good choice\. The South Wind is the better discard/);
    expect(pick(item, 'd5').correct).toBe(false);
  });

  it('uses the visible context: a dead tile is the better discard', () => {
    const hand = 'c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 b8 b8 E N';
    expect(answerKey(discardItem(hand))).toEqual(h('E N'));
    const item = discardItem(hand, { discards: h('N N N') });
    expect(answerKey(item)).toEqual(h('N'));
    expect(text(pick(item, 'E'))).toMatch(/every other North Wind is already visible/);
    // An opponent's exposed Pung of East makes the East Wind dead instead.
    expect(answerKey(discardItem(hand, { opponentSets: [h('E E E')] }))).toEqual(h('E'));
  });

  it('counts the learner’s exposed sets, and checks the hand size', () => {
    const item = discardItem('c1 c2 c3 b2 b3 b4 d1 d1 E b9 d5', { exposed: [h('Rd Rd Rd')] });
    expect(answerKey(item)).toEqual(h('E'));
    expect(() => answerKey(discardItem('c1 c2 c3'))).toThrow(/14 tiles/);
    expect(() => pick(BRIEF, 'Rd')).toThrow(/not in the hand/);
    expect(() =>
      answerKey(discardItem('c1 c2 c3 b2 b3 b4 d1 d1 E b9 d5', { exposed: [h('c1 c5 c9')] })),
    ).toThrow(/not a valid set/);
  });

  it('when every tile is equally good, says why the chosen one is fine', () => {
    // Four isolated honors and nothing else to compare with apart from each other.
    const item = discardItem('c1 c2 c3 b4 b5 b6 d7 d8 d9 c5 c5 c5 E S');
    const r = pick(item, 'E');
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(/East Wind/);
  });
});

describe('strategic claimDecision (US6)', () => {
  const base: Omit<ClaimDecisionExercise, 'hand' | 'discard'> = {
    kind: 'claimDecision',
    prompt: 'Claim or pass?',
    hints: ['Would the claim bring you closer to winning?'],
    seat: 'south',
    strategic: true,
  };

  it('prefers passing when a Chow would not help, though it is allowed', () => {
    // 2-3-4 of Dots is already a set; claiming the 1 only swaps it for 1-2-3 and exposes it.
    const item: ClaimDecisionExercise = {
      ...base,
      hand: h('c1 c2 c3 b4 b5 b6 d2 d3 d4 E E S N'),
      discard: { tile: h('d1')[0] as never, by: 'east' },
    };
    expect(answerKey(item)).toEqual(['pass']);
    const chow = grade(item, { kind: 'claimDecision', claim: 'chow' });
    expect(chow.correct).toBe(false);
    expect(text(chow)).toMatch(
      /^Claiming it for a Chow is allowed, but it is not the best move here\./,
    );
    const pass = grade(item, { kind: 'claimDecision', claim: 'pass' });
    expect(pass.correct).toBe(true);
    expect(text(pass)).toMatch(
      /^Good decision\. Pass: claiming the One of Dots would not bring your hand closer/,
    );
  });

  it('claims a Pung of Dragons, which scores extra, and keeps rules feedback for illegal claims', () => {
    const item: ClaimDecisionExercise = {
      ...base,
      hand: h('c1 c2 c3 b4 b5 b6 d2 d3 Rd Rd S W N'),
      discard: { tile: h('Rd')[0] as never, by: 'west' },
    };
    expect(answerKey(item)).toEqual(['pung']);
    expect(grade(item, { kind: 'claimDecision', claim: 'pung' }).correct).toBe(true);
    const pass = grade(item, { kind: 'claimDecision', claim: 'pass' });
    expect(pass.correct).toBe(false);
    expect(text(pass)).toMatch(/^Passing is allowed, but it is not the best move here\./);
    const chow = grade(item, { kind: 'claimDecision', claim: 'chow' });
    expect(chow.correct).toBe(false);
    expect(chow.feedback[0]?.templateId).toBe('claim.illegal');
  });
});
