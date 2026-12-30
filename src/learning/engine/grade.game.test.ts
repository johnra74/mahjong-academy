import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { renderExplanation } from '@/coach/templates/en';
import type { ClaimDecisionExercise, SetupStepExercise } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import './graders';

const k = (s: string) => s.split(' ').map(kindId);
const text = (r: ReturnType<typeof grade>) => r.feedback.map(renderExplanation).join(' ');

const setup: SetupStepExercise = {
  kind: 'setupStep',
  prompt: 'Set up the table.',
  hints: ['h'],
  seed: 5,
  dealer: 'south',
  steps: ['shuffle', 'buildWall', 'chooseDealer', 'deal', 'replaceBonus'],
};

describe('setupStep grader', () => {
  it('accepts steps in order and reveals the engine snapshot', () => {
    const r = grade(setup, { kind: 'setupStep', position: 0, choice: 'shuffle' });
    expect(r.correct).toBe(true);
    expect(text(r)).toMatch(/shuffled/);
    expect(r.feedback[0]?.ruleId).toBe('CC-SETUP-WALL');
    const deal = grade(setup, { kind: 'setupStep', position: 3, choice: 'deal' });
    expect(
      (deal.revealed as { state: { players: { south: { concealed: unknown[] } } } }).state.players
        .south.concealed,
    ).toHaveLength(14);
  });

  it('explains a step taken too early', () => {
    const r = grade(setup, { kind: 'setupStep', position: 1, choice: 'deal' });
    expect(r.correct).toBe(false);
    expect(text(r)).toBe(
      'Not yet: first build the wall. The wall must be built from the shuffled tiles before anything can be drawn from it.',
    );
  });

  it('needs the seat with the highest dice to be chosen as dealer', () => {
    expect(
      grade(setup, { kind: 'setupStep', position: 2, choice: 'chooseDealer', seat: 'south' })
        .correct,
    ).toBe(true);
    const r = grade(setup, {
      kind: 'setupStep',
      position: 2,
      choice: 'chooseDealer',
      seat: 'west',
    });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/South threw the highest total/);
  });

  it('rejects content whose steps are out of order, and gives the answer key', () => {
    expect(answerKey(setup)).toEqual(setup.steps);
    expect(() => answerKey({ ...setup, steps: ['deal', 'shuffle'] })).toThrow(
      /not in Rules Reference order/,
    );
    expect(() => grade(setup, { kind: 'setupStep', position: 9, choice: 'deal' })).toThrow();
  });
});

const chowFromOpposite: ClaimDecisionExercise = {
  kind: 'claimDecision',
  prompt: 'North discards the 5 of Bamboo. What do you do?',
  hints: ['h'],
  discard: { tile: kindId('bam-5'), by: 'north' },
  seat: 'south',
  hand: k('bam-4 bam-6 char-1 char-1 dot-9'),
};

describe('claimDecision grader', () => {
  it('refuses a Chow from the opposite seat with the rule, and accepts passing', () => {
    const r = grade(chowFromOpposite, { kind: 'claimDecision', claim: 'chow' });
    expect(r.correct).toBe(false);
    expect(r.feedback[0]?.ruleId).toBe('CC-CLAIM-CHOW-FROM-LEFT');
    expect(text(r)).toMatch(/only be claimed from the player just before you/);
    const p = grade(chowFromOpposite, { kind: 'claimDecision', claim: 'pass' });
    expect(p.correct).toBe(true);
    expect(text(p)).toMatch(/only be claimed from the player just before you/);
    expect(answerKey(chowFromOpposite)).toEqual(['pass']);
  });

  it('accepts a Chow from the player on your left', () => {
    const fromLeft = {
      ...chowFromOpposite,
      discard: { tile: kindId('bam-5'), by: 'east' as const },
    };
    const r = grade(fromLeft, { kind: 'claimDecision', claim: 'chow' });
    expect(r.correct).toBe(true);
    expect(text(r)).toBe(
      'Yes: claim the Five of Bamboo for a Chow. It came from the player just before you, and it completes a run in your hand.',
    );
    const pass = grade(fromLeft, { kind: 'claimDecision', claim: 'pass' });
    expect(pass.correct).toBe(false);
    expect(text(pass)).toMatch(/You could claim the Five of Bamboo for a Chow/);
  });

  it('prefers a Pung to a Chow and accepts a Kong or Pung when both are possible', () => {
    const both = {
      ...chowFromOpposite,
      discard: { tile: kindId('bam-5'), by: 'east' as const },
      hand: k('bam-4 bam-5 bam-5 bam-6 dot-1'),
    };
    const r = grade(both, { kind: 'claimDecision', claim: 'chow' });
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/claiming it for a Pung comes first/);
    expect(grade(both, { kind: 'claimDecision', claim: 'pung' }).correct).toBe(true);
    const three = { ...both, hand: k('bam-5 bam-5 bam-5 dot-1') };
    expect(answerKey(three)).toEqual(['kong', 'pung']);
    expect(grade(three, { kind: 'claimDecision', claim: 'win' }).feedback[0]?.ruleId).toBe(
      'CC-HAND-FOUR-SETS-PAIR',
    );
  });

  it('accepts a winning claim, counting exposed sets', () => {
    const win: ClaimDecisionExercise = {
      ...chowFromOpposite,
      hand: k('char-1 char-2 char-3 bam-7 bam-8 bam-9 dot-4 dot-4 dot-4 bam-5'),
      exposed: [k('wind-east wind-east wind-east')],
    };
    expect(answerKey(win)).toEqual(['win']);
    expect(grade(win, { kind: 'claimDecision', claim: 'win' }).correct).toBe(true);
    expect(grade(win, { kind: 'claimDecision', claim: 'pung' }).feedback[0]?.ruleId).toBe(
      'CC-CLAIM-PUNG-ANY',
    );
  });

  it('settles a contest by priority and by turn order', () => {
    const contest: ClaimDecisionExercise = {
      ...chowFromOpposite,
      discard: { tile: kindId('dot-5'), by: 'east' },
      contest: [
        { seat: 'south', claim: 'chow', hand: k('dot-4 dot-6') },
        { seat: 'north', claim: 'pung', hand: k('dot-5 dot-5') },
      ],
    };
    expect(answerKey(contest)).toBe('north');
    const r = grade(contest, { kind: 'claimDecision', winner: 'south' });
    expect(r.correct).toBe(false);
    expect(text(r)).toBe('North gets the Five of Dots for a Pung. A Pung or Kong beats a Chow.');
    const winHand =
      'char-1 char-2 char-3 bam-7 bam-8 bam-9 dot-1 dot-1 dot-1 wind-east wind-east wind-east dot-5';
    const twoWins = {
      ...contest,
      discard: { tile: kindId('dot-5'), by: 'south' as const },
      contest: [
        {
          seat: 'east' as const,
          claim: 'win' as const,
          hand: k(
            'char-4 char-5 char-6 bam-1 bam-2 bam-3 char-9 char-9 char-9 dragon-red dragon-red dragon-red dot-5',
          ),
        },
        { seat: 'north' as const, claim: 'win' as const, hand: k(winHand) },
      ],
    };
    // After South come West, North, then East: North is first of the two winners.
    expect(answerKey(twoWins)).toBe('north');
    expect(grade(twoWins, { kind: 'claimDecision', winner: 'north' }).feedback[0]?.ruleId).toBe(
      'CC-CLAIM-MULTIPLE-WIN',
    );
    expect(() =>
      answerKey({ ...contest, contest: [{ seat: 'west', claim: 'chow', hand: k('dot-4 dot-6') }] }),
    ).toThrow(/cannot claim/);
    expect(() => grade(chowFromOpposite, { kind: 'claimDecision', winner: 'east' })).toThrow();
  });
});
