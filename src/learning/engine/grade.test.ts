import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import type { Exercise } from '../content/types';
import { NotYetGradableError, grade, isGradable } from './grade';

const mc: Exercise = {
  kind: 'multipleChoice',
  prompt: 'How many players?',
  hints: ['Count the sides of the table.'],
  options: [
    { id: 'a', text: 'Two', correct: false, feedback: 'Mahjong is played by four.' },
    { id: 'b', text: 'Four', correct: true, feedback: 'Yes, one on each side of the table.' },
  ],
};

describe('grade: multipleChoice', () => {
  it('marks the correct option and returns its feedback', () => {
    const r = grade(mc, { kind: 'multipleChoice', optionId: 'b' });
    expect(r.correct).toBe(true);
    expect(r.feedback.map(renderExplanation)).toEqual(['Yes, one on each side of the table.']);
  });

  it('explains a wrong option', () => {
    const r = grade(mc, { kind: 'multipleChoice', optionId: 'a' });
    expect(r.correct).toBe(false);
    expect(renderExplanation(r.feedback[0]!)).toBe('Mahjong is played by four.');
  });

  it('rejects unknown options and mismatched answer kinds', () => {
    expect(() => grade(mc, { kind: 'multipleChoice', optionId: 'z' })).toThrow(/Unknown option/);
    expect(() => grade(mc, { kind: 'isHandComplete', complete: true })).toThrow(/given for a/);
  });
});

describe('grade: kinds without a grader yet', () => {
  it('throws a clear error', () => {
    // chooseDiscard is graded in US6.
    const item: Exercise = { kind: 'chooseDiscard', prompt: 'p', hints: ['h'], hand: [] };
    expect(isGradable('chooseDiscard')).toBe(false);
    expect(() => grade(item, { kind: 'isHandComplete', complete: true })).toThrow(/given for a/);
    expect(() => grade(item, { kind: 'chooseDiscard' } as never)).toThrow(NotYetGradableError);
  });
});
