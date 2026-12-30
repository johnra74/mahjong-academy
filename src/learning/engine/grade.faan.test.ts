import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import { HK_RULES } from '@/engine/rules/ruleIds';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { countQ } from '../content/hk-hong-kong/shared';
import type { CountFaanExercise } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import './graders';

const text = (r: ReturnType<typeof grade>) => r.feedback.map(renderExplanation).join(' ');

/** Concealed all Chows, self-drawn, with South's own Flower: 4 faan. */
const item = countQ(
  'x',
  {
    hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
    win: 'd8',
    by: 'selfDraw',
    seat: 'south',
    bonus: ['flower-orchid'],
  },
  ['allChows', 'ownFlower', 'noBonus', 'concealed', 'selfDrawn', 'allPungs'],
  { patterns: ['allChows', 'ownFlower', 'concealed', 'selfDrawn'], faan: 4 },
  ['h'],
) as CountFaanExercise;
const RIGHT = ['allChows', 'ownFlower', 'concealed', 'selfDrawn'];

/** Great three Dragons and more: 14 faan, capped at 10. */
const capped = countQ(
  'y',
  {
    hand: 'Rd Rd Rd Gd Gd Gd Wd Wd Wd b2 b2 b3 b4 b5',
    win: 'b5',
    by: 'selfDraw',
    seat: 'south',
    bonus: ['flower-orchid'],
  },
  ['greatDragons', 'mixedOneSuit', 'ownFlower', 'concealed', 'selfDrawn', 'pureOneSuit'],
  {
    patterns: ['greatDragons', 'mixedOneSuit', 'ownFlower', 'concealed', 'selfDrawn'],
    faan: 10,
  },
  ['h'],
) as CountFaanExercise;

describe('countFaan grader (T048)', () => {
  it('accepts the right patterns and total, naming them', () => {
    const r = grade(item, { kind: 'countFaan', patterns: [...RIGHT].reverse(), faan: 4 }, hongKong);
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(/^Right: .*Own Flower.*, 4 faan in all\.$/);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.FAAN_COUNTING);
  });

  it('names a missed pattern and its faan first', () => {
    const r = grade(
      item,
      { kind: 'countFaan', patterns: ['allChows', 'concealed'], faan: 2 },
      hongKong,
    );
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/you missed Own Flower, worth 1 faan here/);
  });

  it('names a pattern the hand does not have', () => {
    const r = grade(
      item,
      { kind: 'countFaan', patterns: [...RIGHT, 'noBonus'], faan: 5 },
      hongKong,
    );
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/No Flowers or Seasons does not apply to this hand/);
  });

  it('shows the sum when only the total is wrong', () => {
    const r = grade(item, { kind: 'countFaan', patterns: RIGHT, faan: 5 }, hongKong);
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/add up to 1 \+ 1 \+ 1 \+ 1 = 4 faan/);
  });

  it('explains the limit when the patterns add up to more than 10', () => {
    const r = grade(
      capped,
      { kind: 'countFaan', patterns: capped.expected.patterns, faan: 14 },
      hongKong,
    );
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/= 14 faan, which is over the limit, so the hand counts as 10/);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.LIMIT);
    expect(
      grade(capped, { kind: 'countFaan', patterns: capped.expected.patterns, faan: 10 }, hongKong)
        .correct,
    ).toBe(true);
  });

  it('derives its answer key from the engine and refuses choices that leave out a right pattern', () => {
    expect(answerKey(item, hongKong)).toEqual({ patterns: RIGHT, faan: 4 });
    expect(() => answerKey({ ...item, choices: ['allChows'] }, hongKong)).toThrow(/leave out/);
  });
});
