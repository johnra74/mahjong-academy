import { kindId } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { WinMethod } from '@/engine/rules/types';
import { h, hs } from '../helpers';
import type { Question, ScoredHand, ScoreStep } from '../types';

/** A winning hand in shorthand (see `h`); bonus tiles are kind ids such as "flower-plum". */
export function hand(spec: {
  hand: string;
  exposed?: string[];
  kongs?: string;
  win: string;
  by?: WinMethod;
  seat: Seat;
  round?: Seat;
  bonus?: string[];
  flags?: Record<string, boolean>;
}): ScoredHand {
  return {
    hand: h(spec.hand),
    ...(spec.exposed ? { exposed: hs(...spec.exposed) } : {}),
    ...(spec.kongs ? { concealedKongs: h(spec.kongs) } : {}),
    winningTile: h(spec.win)[0] ?? kindId('char-1'),
    winBy: spec.by ?? 'discard',
    seatWind: spec.seat,
    roundWind: spec.round ?? 'east',
    ...(spec.bonus ? { bonus: spec.bonus.map(kindId) } : {}),
    ...(spec.flags ? { flags: spec.flags } : {}),
  };
}

const ASK_PROMPT: Record<string, string> = {
  basePoints: 'How many base points does this hand score?',
  totalDoubles: 'How many doubles does this hand earn?',
  finalScore: 'What is the final score of this hand?',
};

/**
 * A scoring question. `expected` is the authored answer; the content lint checks it against the
 * engine (L-7).
 */
export function scoreQ(
  id: string,
  scored: ScoredHand,
  expected: Partial<Record<ScoreStep, number>>,
  hints: string[],
  prompt?: string,
): Question {
  const ask = (['basePoints', 'totalDoubles', 'finalScore'] as const).filter(
    (s) => expected[s] !== undefined,
  );
  return {
    id,
    kind: 'computeScore',
    prompt: prompt ?? (ask.length === 1 ? (ASK_PROMPT[ask[0] ?? ''] ?? '') : 'Score this hand.'),
    hints,
    ...scored,
    ask,
    expected,
  };
}
