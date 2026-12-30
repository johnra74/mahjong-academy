import { h, hs } from '../helpers';
import type { Question } from '../types';

export const completeQ = (
  id: string,
  hand: string,
  hints: string[],
  exposed?: string[],
): Question => ({
  id,
  kind: 'isHandComplete',
  prompt: 'Is this hand complete?',
  hints,
  hand: h(hand),
  ...(exposed ? { exposed: hs(...exposed) } : {}),
});

export const waitsQ = (id: string, hand: string, waits: string, hints: string[]): Question => ({
  id,
  kind: 'findWaits',
  prompt: 'Which tiles would complete this hand?',
  hints,
  hand: h(hand),
  expected: h(waits),
});
