import { afterEach, describe, expect, it } from 'vitest';
import { t } from '../content/helpers';
import type { Exercise } from '../content/types';
import { answerKey, groupFor, registerClaimVerifiers, verifyClaims } from './answerKey';

describe('answerKey', () => {
  it('computes the group of every tile for category and sort exercises', () => {
    const sort: Exercise = {
      kind: 'sortIntoGroups',
      prompt: 'p',
      hints: ['h'],
      tiles: t('dot-1', 'wind-east'),
      groups: ['numbered', 'honor'],
    };
    expect(answerKey(sort)).toEqual({ 'dot-1': 'numbered', 'wind-east': 'honor' });
    const id: Exercise = {
      kind: 'identifyCategory',
      prompt: 'p',
      hints: ['h'],
      tiles: t('flower-plum'),
      options: ['suit', 'bonus'],
    };
    expect(answerKey(id)).toEqual({ 'flower-plum': 'bonus' });
  });

  it('has no computed key for authored kinds', () => {
    expect(
      answerKey({ kind: 'multipleChoice', prompt: 'p', hints: ['h'], options: [] }),
    ).toBeUndefined();
  });

  it('refuses unsolvable items: a tile matching no group or several groups', () => {
    expect(() => groupFor(t('flower-plum')[0]!, ['numbered', 'honor'])).toThrow(/matches 0/);
    expect(() => groupFor(t('dot-1')[0]!, ['suit', 'numbered'])).toThrow(/matches 2/);
  });
});

describe('verifyClaims (L-7)', () => {
  afterEach(() =>
    registerClaimVerifiers({
      meldType: undefined,
      complete: undefined,
      waits: undefined,
      score: undefined,
    } as never),
  );

  it('reports claims that cannot be checked yet', () => {
    registerClaimVerifiers({
      meldType: undefined,
      complete: undefined,
      waits: undefined,
      score: undefined,
    } as never);
    const problems = verifyClaims(
      { meldType: 'pung', complete: true, waits: [], score: 10 },
      t('dot-1'),
    );
    expect(problems).toHaveLength(4);
    expect(problems[0]).toMatch(/cannot be verified yet/);
  });

  it('compares each claim with the registered engine check', () => {
    registerClaimVerifiers({
      meldType: () => 'pung',
      complete: () => false,
      waits: () => ({ kinds: t('dot-3', 'dot-6'), type: 'multiple' }),
      score: () => 8,
    });
    expect(
      verifyClaims(
        {
          meldType: 'pung',
          complete: false,
          waits: t('dot-6', 'dot-3'),
          waitType: 'multiple',
          score: 8,
        },
        [],
      ),
    ).toEqual([]);
    const wrong = verifyClaims(
      { meldType: 'chow', complete: true, waits: t('dot-3'), waitType: 'single', score: 9 },
      [],
    );
    expect(wrong).toHaveLength(5);
    expect(wrong.join(' ')).toMatch(/engine says "pung"/);
  });

  it('treats a missing wait result as no waits', () => {
    registerClaimVerifiers({ waits: () => undefined });
    expect(verifyClaims({ waits: t('dot-3'), waitType: 'single' }, [])).toHaveLength(2);
  });
});
