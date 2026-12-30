/**
 * Helpers for the Hong Kong module (feature 002). Every hand is scored by the Hong Kong engine
 * when the content lint runs (L-7), so an authored answer can never disagree with the rules.
 */
import type { Seat } from '@/domain/tiles';
import type { WinMethod } from '@/engine/rules/types';
import { h, hs } from '../helpers';
import { hand } from '../m8-scoring/shared';
import type { LessonHand, Question, ScoredHand, ScoreStep } from '../types';

export interface HandSpec {
  hand: string;
  exposed?: readonly string[];
  kongs?: string;
  win: string;
  by?: WinMethod;
  seat: Seat;
  round?: Seat;
  bonus?: readonly string[];
  flags?: Readonly<Record<string, boolean>>;
}

/** A Hong Kong winning hand in shorthand. */
export const hkHand = (spec: HandSpec): ScoredHand =>
  hand({
    ...spec,
    ...(spec.exposed ? { exposed: [...spec.exposed] } : {}),
    ...(spec.bonus ? { bonus: [...spec.bonus] } : {}),
    ...(spec.flags ? { flags: { ...spec.flags } } : {}),
  } as Parameters<typeof hand>[0]);

/** A hand for "valid win or not?": its tiles, and how it was won. */
export function winHand(spec: HandSpec): LessonHand {
  const s = hkHand(spec);
  return {
    hand: s.hand,
    ...(s.exposed ? { exposed: s.exposed } : {}),
    win: {
      winningTile: s.winningTile,
      winBy: s.winBy,
      seatWind: s.seatWind,
      roundWind: s.roundWind,
      ...(s.bonus ? { bonus: s.bonus } : {}),
      ...(s.flags ? { flags: s.flags } : {}),
      ...(s.concealedKongs ? { concealedKongs: s.concealedKongs } : {}),
    },
  };
}

/** "Valid win or not?" as a question. `expected` is checked against the engine (L-7). */
export function validWinQ(id: string, spec: HandSpec, valid: boolean, hints: string[]): Question {
  return {
    id,
    kind: 'isHandComplete',
    checkMinimum: true,
    prompt: 'Is this a valid win under the Hong Kong rules?',
    hints,
    ...winHand(spec),
    expected: valid,
  };
}

/** Count the faan, as a question. */
export function countQ(
  id: string,
  spec: HandSpec,
  choices: string[],
  expected: { patterns: string[]; faan: number },
  hints: string[],
): Question {
  return {
    id,
    kind: 'countFaan',
    prompt: 'Pick the patterns this hand shows, then count its faan.',
    hints,
    ...hkHand(spec),
    choices,
    expected,
  };
}

const ASK_PROMPT: Partial<Record<ScoreStep, string>> = {
  faan: 'How many faan is this hand worth?',
  finalScore: 'What is the base payment for this hand?',
  shooterPays: 'How much does the player who gave up the winning tile pay?',
};

/** A Hong Kong payment question: some of faan, base and what the shooter pays. */
export function payQ(
  id: string,
  spec: HandSpec,
  expected: Partial<Record<ScoreStep, number>>,
  hints: string[],
  prompt?: string,
): Question {
  const ask = (['faan', 'finalScore', 'shooterPays'] as const).filter(
    (s) => expected[s] !== undefined,
  );
  return {
    id,
    kind: 'computeScore',
    prompt:
      prompt ?? (ask.length === 1 ? (ASK_PROMPT[ask[0] ?? 'faan'] ?? '') : 'Work out the payment.'),
    hints,
    ...hkHand(spec),
    ask,
    expected,
  };
}

export { h, hs };
