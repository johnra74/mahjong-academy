import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import { t } from '../content/helpers';
import type { Exercise } from '../content/types';
import { grade } from './grade';
import './graders';
import { HK_RULES } from '@/engine/rules/ruleIds';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { validWinQ } from '../content/hk-hong-kong/shared';
import { answerKey } from './answerKey';

const text = (r: ReturnType<typeof grade>) => r.feedback.map(renderExplanation).join(' ');

describe('buildMeld', () => {
  const chow: Exercise = {
    kind: 'buildMeld',
    prompt: 'Build a Chow',
    hints: ['h'],
    tray: t('bam-4', 'bam-5', 'bam-6', 'dot-8', 'dot-9', 'dot-1'),
    target: 'chow',
  };
  const any: Exercise = { ...chow, target: 'any' };

  it('accepts a valid set and names it with the reason', () => {
    const r = grade(chow, { kind: 'buildMeld', tiles: t('bam-4', 'bam-5', 'bam-6') });
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(
      /Four of Bamboo, Five of Bamboo and Six of Bamboo make a Chow: three numbers in a row of one suit\./,
    );
    expect(r.revealed).toEqual({ type: 'chow' });
  });

  it('rejects with the specific rule broken', () => {
    const r = grade(any, { kind: 'buildMeld', tiles: t('dot-8', 'dot-9', 'dot-1') });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/do not wrap around/);
    expect(r.revealed).toEqual({ ruleId: 'CC-MELD-CHOW-NO-WRAP' });
    expect(r.feedback[0]?.ruleId).toBe('CC-MELD-CHOW-NO-WRAP');
  });

  it('a valid set of the wrong type is not what was asked', () => {
    const pung: Exercise = { ...chow, tray: t('dot-2', 'dot-2', 'dot-2'), target: 'chow' };
    const r = grade(pung, { kind: 'buildMeld', tiles: t('dot-2', 'dot-2', 'dot-2') });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/That is a Pung, not a Chow/);
  });

  it('rejects tiles that are not in the tray', () => {
    expect(() =>
      grade(chow, { kind: 'buildMeld', tiles: t('char-1', 'char-2', 'char-3') }),
    ).toThrow(/not in the tray/);
  });
});

describe('isHandComplete', () => {
  const complete: Exercise = {
    kind: 'isHandComplete',
    prompt: 'Complete?',
    hints: ['h'],
    hand: t(
      'char-1',
      'char-2',
      'char-3',
      'bam-4',
      'bam-5',
      'bam-6',
      'dot-7',
      'dot-7',
      'dot-7',
      'wind-east',
      'wind-east',
      'wind-east',
      'dragon-red',
      'dragon-red',
    ),
  };
  const incomplete: Exercise = {
    ...complete,
    hand: t(
      'char-1',
      'char-2',
      'char-4',
      'bam-4',
      'bam-5',
      'bam-6',
      'dot-7',
      'dot-7',
      'dot-7',
      'wind-east',
      'wind-east',
      'wind-east',
      'dragon-red',
      'dragon-red',
    ),
  };

  it('grades complete hands and reveals the split', () => {
    const r = grade(complete, { kind: 'isHandComplete', complete: true });
    expect(r.correct).toBe(true);
    expect((r.revealed as unknown[]).length).toBe(1);
    expect(grade(complete, { kind: 'isHandComplete', complete: false }).correct).toBe(false);
  });

  it('grades incomplete hands', () => {
    expect(grade(incomplete, { kind: 'isHandComplete', complete: false }).correct).toBe(true);
    const r = grade(incomplete, { kind: 'isHandComplete', complete: true });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/cannot be split into four sets and a pair/);
  });

  it('counts exposed sets', () => {
    const withExposed: Exercise = {
      ...complete,
      hand: t(
        'bam-4',
        'bam-5',
        'bam-6',
        'dot-7',
        'dot-7',
        'dot-7',
        'wind-east',
        'wind-east',
        'wind-east',
        'dragon-red',
        'dragon-red',
      ),
      exposed: [t('char-1', 'char-2', 'char-3')],
    };
    expect(grade(withExposed, { kind: 'isHandComplete', complete: true }).correct).toBe(true);
  });
});

describe('isHandComplete with the Hong Kong minimum (T048)', () => {
  const CHICKEN = {
    hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
    exposed: ['c4 c5 c6'],
    win: 'd8',
    seat: 'south',
    bonus: ['flower-chrysanthemum'],
  } as const;
  const PLAIN = {
    hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
    win: 'd8',
    seat: 'south',
  } as const;

  it('calls a complete hand under 3 faan not a valid win, citing the minimum', () => {
    const q = validWinQ('a', CHICKEN, false, ['h']) as Exercise;
    const r = grade(q, { kind: 'isHandComplete', complete: true }, hongKong);
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(
      /It is complete \(.*\), but only 1 faan; you need 3\. Not a valid win\./,
    );
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.WIN_MINIMUM_FAAN);
    expect(grade(q, { kind: 'isHandComplete', complete: false }, hongKong).correct).toBe(true);
    expect(answerKey(q, hongKong)).toBe(false);
  });

  it('accepts a complete hand of 3 faan or more as a valid win', () => {
    const q = validWinQ('b', PLAIN, true, ['h']) as Exercise;
    const r = grade(q, { kind: 'isHandComplete', complete: true }, hongKong);
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(/worth 3 faan, at least the 3 you need: a valid win/);
    expect(answerKey(q, hongKong)).toBe(true);
  });

  it('without checkMinimum, grades completeness only, whatever the rule set', () => {
    const { checkMinimum: _, ...plain } = validWinQ('c', CHICKEN, false, ['h']) as Exercise & {
      checkMinimum?: boolean;
    };
    expect(grade(plain, { kind: 'isHandComplete', complete: true }, hongKong).correct).toBe(true);
    expect(answerKey(plain, hongKong)).toBe(true);
  });
});

describe('findWaits', () => {
  const item: Exercise = {
    kind: 'findWaits',
    prompt: 'Waits?',
    hints: ['h'],
    hand: t(
      'char-1',
      'char-2',
      'char-3',
      'bam-4',
      'bam-5',
      'bam-6',
      'dot-7',
      'dot-7',
      'dot-7',
      'dot-3',
      'dot-4',
      'wind-east',
      'wind-east',
    ),
  };

  it('accepts exactly the waits and reports the wait type', () => {
    const r = grade(item, { kind: 'findWaits', kinds: t('dot-5', 'dot-2') });
    expect(r.correct).toBe(true);
    expect(r.revealed).toEqual({
      waits: t('dot-2', 'dot-5'),
      type: 'multiple',
      missed: [],
      wrong: [],
    });
    expect(text(r)).toMatch(/multiple wait/);
  });

  it('reveals missed waits and wrong picks', () => {
    const r = grade(item, { kind: 'findWaits', kinds: t('dot-2', 'dot-6') });
    expect(r.correct).toBe(false);
    expect(r.revealed).toEqual({
      waits: t('dot-2', 'dot-5'),
      type: 'multiple',
      missed: t('dot-5'),
      wrong: t('dot-6'),
    });
    expect(text(r)).toMatch(/You missed Five of Dots/);
    expect(text(r)).toMatch(/Six of Dots would not complete/);
  });

  it('refuses a hand that is not one tile short', () => {
    expect(() => grade({ ...item, hand: t('dot-1') }, { kind: 'findWaits', kinds: [] })).toThrow(
      /not one tile short/,
    );
  });
});
