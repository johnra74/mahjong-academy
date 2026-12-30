import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { renderExplanation } from '@/coach/templates/en';
import type { Exercise } from '../content/types';
import { grade } from './grade';
import './graders';

const k = kindId;
const text = (r: ReturnType<typeof grade>) => r.feedback.map(renderExplanation).join(' ');

describe('identifyCategory', () => {
  const item: Exercise = {
    kind: 'identifyCategory',
    prompt: 'Which family?',
    hints: ['h'],
    tiles: [k('dragon-red'), k('dot-3')],
    options: ['suit', 'honor', 'bonus'],
  };

  it('accepts the right family and says why', () => {
    const r = grade(item, { kind: 'identifyCategory', tile: k('dragon-red'), group: 'honor' });
    expect(r.correct).toBe(true);
    expect(text(r)).toContain('Red Dragon belongs with the Honor tiles');
  });

  it('explains a wrong answer, naming the tile and the right group', () => {
    const r = grade(item, { kind: 'identifyCategory', tile: k('dot-3'), group: 'honor' });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/Three of Dots belongs with the Suit tiles, not the Honor tiles\./);
    expect(r.revealed).toBe('suit');
  });

  it('rejects tiles that are not part of the exercise', () => {
    expect(() =>
      grade(item, { kind: 'identifyCategory', tile: k('bam-1'), group: 'suit' }),
    ).toThrow(/not in this exercise/);
  });
});

describe('matchIdentical', () => {
  const item: Exercise = {
    kind: 'matchIdentical',
    prompt: 'Find pairs',
    hints: ['h'],
    tiles: [k('char-1'), k('char-1'), k('char-7'), k('char-7')],
  };

  it('accepts two identical tiles', () => {
    const r = grade(item, { kind: 'matchIdentical', a: k('char-7'), b: k('char-7') });
    expect(r.correct).toBe(true);
    expect(text(r)).toContain('Seven of Characters');
  });

  it('explains a mismatch, naming both tiles', () => {
    const r = grade(item, { kind: 'matchIdentical', a: k('char-1'), b: k('char-7') });
    expect(r.correct).toBe(false);
    expect(text(r)).toContain('One of Characters and Seven of Characters');
  });
});

describe('sortIntoGroups', () => {
  const item: Exercise = {
    kind: 'sortIntoGroups',
    prompt: 'Sort by suit',
    hints: ['h'],
    tiles: [k('bam-2'), k('dot-5'), k('char-9')],
    groups: ['characters', 'bamboo', 'dots'],
  };

  it('accepts the right suit', () => {
    expect(grade(item, { kind: 'sortIntoGroups', tile: k('dot-5'), group: 'dots' }).correct).toBe(
      true,
    );
  });

  it('refuses a Bamboo tile in Dots, naming the tile and the correct group', () => {
    const r = grade(item, { kind: 'sortIntoGroups', tile: k('bam-2'), group: 'dots' });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(
      /Two of Bamboo doesn.t go with the Dots\. It belongs with the Bamboo\./,
    );
    expect(text(r)).toMatch(/sticks/);
  });

  it('works for numbered vs honor', () => {
    const nh: Exercise = {
      ...item,
      tiles: [k('wind-east'), k('dot-1')],
      groups: ['numbered', 'honor'],
    };
    expect(
      grade(nh, { kind: 'sortIntoGroups', tile: k('wind-east'), group: 'honor' }).correct,
    ).toBe(true);
    expect(grade(nh, { kind: 'sortIntoGroups', tile: k('dot-1'), group: 'honor' }).correct).toBe(
      false,
    );
  });
});

describe('matchIdentical with tiles not in the grid', () => {
  it('throws', () => {
    const item: Exercise = {
      kind: 'matchIdentical',
      prompt: 'p',
      hints: ['h'],
      tiles: t2('dot-1', 'dot-1'),
    };
    expect(() => grade(item, { kind: 'matchIdentical', a: k('dot-1'), b: k('dot-2') })).toThrow(
      /not in this exercise/,
    );
  });
});

function t2(...ids: string[]) {
  return ids.map(k);
}
