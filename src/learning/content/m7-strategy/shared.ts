import type { Seat } from '@/domain/tiles';
import { h, hs } from '../helpers';
import type { ChooseDiscardExercise, ClaimDecisionExercise, Question } from '../types';

interface DiscardContext {
  discards?: string;
  opponentSets?: string[];
  exposed?: string[];
}

/** The fields of a chooseDiscard item: `best` is every equally good discard, in tile order. */
export function discard(
  prompt: string,
  hand: string,
  best: string,
  hints: string[],
  ctx: DiscardContext = {},
): ChooseDiscardExercise {
  return {
    kind: 'chooseDiscard',
    prompt,
    hints,
    hand: h(hand),
    ...(ctx.exposed ? { exposed: hs(...ctx.exposed) } : {}),
    ...(ctx.discards ? { discards: h(ctx.discards) } : {}),
    ...(ctx.opponentSets ? { opponentSets: hs(...ctx.opponentSets) } : {}),
    expected: h(best),
  };
}

export const discardQ = (
  id: string,
  hand: string,
  best: string,
  hints: string[],
  ctx: DiscardContext = {},
): Question => ({ id, ...discard('Which tile would you discard?', hand, best, hints, ctx) });

/** A strategic claim decision for South: claim (which kind) or pass, judged by the coach. */
export function claim(
  prompt: string,
  hand: string,
  tile: string,
  by: Seat,
  best: 'chow' | 'pung' | 'pass',
  hints: string[],
): ClaimDecisionExercise {
  return {
    kind: 'claimDecision',
    prompt,
    hints,
    seat: 'south',
    hand: h(hand),
    discard: { tile: h(tile)[0] as ClaimDecisionExercise['discard']['tile'], by },
    strategic: true,
    expected: [best],
  };
}

export const claimQ = (
  id: string,
  hand: string,
  tile: string,
  by: Seat,
  best: 'chow' | 'pung' | 'pass',
  hints: string[],
): Question => ({ id, ...claim('Claim it, or pass?', hand, tile, by, best, hints) });
