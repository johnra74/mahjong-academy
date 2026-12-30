import type { Seat, TileKindId } from '@/domain/tiles';
import { h } from '../helpers';
import type { ClaimDecisionExercise, Question } from '../types';

/** A ready hand waiting for the 5 of Dots (to pair it). */
export const READY = 'c1 c2 c3 b7 b8 b9 d4 d4 d4 E E E d5';

export function claimItem(
  prompt: string,
  discard: string,
  by: Seat,
  seat: Seat,
  hand: string,
  hints: string[],
  extra: Partial<ClaimDecisionExercise> = {},
): ClaimDecisionExercise {
  return {
    kind: 'claimDecision',
    prompt,
    hints,
    discard: { tile: h(discard)[0] as TileKindId, by },
    seat,
    hand: h(hand),
    ...extra,
  };
}

export const claimQ = (id: string, ...args: Parameters<typeof claimItem>): Question => ({
  id,
  ...claimItem(...args),
});

export function contestQ(
  id: string,
  prompt: string,
  discard: string,
  by: Seat,
  contest: { seat: Seat; claim: 'chow' | 'pung' | 'kong' | 'win'; hand: string }[],
  hints: string[],
): Question {
  return {
    id,
    ...claimItem(prompt, discard, by, contest[0]?.seat ?? 'south', '', hints),
    contest: contest.map((c) => ({ ...c, hand: h(c.hand) })),
  };
}
