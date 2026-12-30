import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { renderExplanation } from '@/coach/templates/en';
import type { ComputeScoreExercise } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import './graders';
import { scoreLessonHand } from './grade.score';

const t = (s: string) => s.split(' ').map(kindId);

// Worked example 13 of the Rules Reference: 24 points, one double (Red Dragons), 48.
const item: ComputeScoreExercise = {
  kind: 'computeScore',
  prompt: 'Score this hand.',
  hints: ['Start with 20 for going out.'],
  hand: t('char-1 char-2 char-3 bam-5 bam-6 bam-7 dot-3 dot-4 dot-5 bam-8 bam-8'),
  exposed: [t('dragon-red dragon-red dragon-red')],
  winningTile: kindId('char-1'),
  winBy: 'discard',
  seatWind: 'south',
  roundWind: 'east',
};

describe('computeScore grader (T141)', () => {
  it('scores the hand with the engine', () => {
    const s = scoreLessonHand(item);
    expect([s.basePoints, s.totalDoubles, s.finalScore]).toEqual([24, 1, 48]);
    expect(answerKey(item)).toEqual({ basePoints: 24, totalDoubles: 1, finalScore: 48 });
  });

  it('accepts the right numbers', () => {
    const r = grade(item, {
      kind: 'computeScore',
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
    });
    expect(r.correct).toBe(true);
    expect(renderExplanation(r.feedback[0] as never)).toMatch(/^Right: this hand scores 48\./);
  });

  it('gives no partial credit and points to the first wrong number', () => {
    const r = grade(item, {
      kind: 'computeScore',
      basePoints: 24,
      totalDoubles: 2,
      finalScore: 96,
    });
    expect(r.correct).toBe(false);
    expect(r.feedback).toHaveLength(1);
    expect(renderExplanation(r.feedback[0] as never)).toBe(
      'Not quite: the number of doubles is 1, not 2. Count the doubles: Pung of Red Dragon (1).',
    );
    const base = grade(item, {
      kind: 'computeScore',
      basePoints: 22,
      totalDoubles: 1,
      finalScore: 48,
    });
    expect(renderExplanation(base.feedback[0] as never)).toMatch(
      /^Not quite: the base points is 24, not 22\. Add up the points: Going out \(Mah Jong\) 20, Pung of Red Dragon \(exposed\) 4\./,
    );
  });

  it('grades only the numbers it asks for, and explains the limit and missing answers', () => {
    const final = { ...item, ask: ['finalScore' as const] };
    expect(grade(final, { kind: 'computeScore', finalScore: 48 }).correct).toBe(true);
    const capped: ComputeScoreExercise = {
      ...item,
      hand: t(
        'char-1 char-1 char-1 char-3 char-3 char-3 char-5 char-5 char-5 char-9 char-9 char-9 char-7 char-7',
      ),
      exposed: [],
      winBy: 'selfDraw',
      ask: ['finalScore'],
    };
    const r = grade(capped, { kind: 'computeScore' });
    expect(renderExplanation(r.feedback[0] as never)).toMatch(
      /not nothing\. 46 × 2\^5 = 1472, which is over the limit, so it scores 1,000\./,
    );
    const noDoubles: ComputeScoreExercise = {
      ...item,
      exposed: [t('char-7 char-8 char-9')],
      hand: t('char-1 char-2 char-3 bam-5 bam-6 bam-7 dot-3 dot-4 dot-5 bam-8 bam-8'),
      ask: ['totalDoubles'],
    };
    expect(
      renderExplanation(
        grade(noDoubles, { kind: 'computeScore', totalDoubles: 1 }).feedback[0] as never,
      ),
    ).toMatch(/This hand has no doubles\./);
  });

  it('explains a limit hand, and refuses incomplete hands', () => {
    const orphans: ComputeScoreExercise = {
      ...item,
      hand: t(
        'char-1 char-9 bam-1 bam-9 dot-1 dot-9 wind-east wind-south wind-west wind-north dragon-red dragon-green dragon-white dragon-red',
      ),
      exposed: [],
      winningTile: kindId('dragon-red'),
      ask: ['finalScore'],
    };
    expect(
      renderExplanation(
        grade(orphans, { kind: 'computeScore', finalScore: 100 }).feedback[0] as never,
      ),
    ).toMatch(/Thirteen Orphans: a limit hand: it scores the limit, 1,000\./);
    expect(() => scoreLessonHand({ ...item, hand: t('char-1 char-2') })).toThrow(/not complete/);
    expect(() => scoreLessonHand({ ...item, winningTile: kindId('wind-west') })).toThrow(
      /winning tile/,
    );
  });
});
