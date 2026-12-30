/**
 * Plays a hand to the end with the beginner policy in every seat (simulations and tests). The
 * rng for each move is derived from the hand's seed and the move number, so it is deterministic.
 */
import { SEATS } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import type { RuleSet } from '@/engine/rules/types';
import { apply } from './apply';
import { createRng, deriveSeed } from './rng';
import type { HandState } from './types';

export function playOut(start: HandState, rules: RuleSet, maxMoves = 2000): HandState {
  let h = start;
  for (let n = 0; h.phase !== 'ended'; n++) {
    if (n > maxMoves) throw new Error('playOut: the hand did not end');
    const seat =
      h.phase === 'awaitingClaims' || h.phase === 'robbingWindow'
        ? SEATS.find((x) => x !== h.lastDiscard?.by && !h.pendingClaims[x])
        : h.turn;
    if (!seat) throw new Error('playOut: no seat to act');
    const rng = createRng(deriveSeed(h.wall.seed, 5000 + h.history.length));
    const r = apply(h, beginnerPolicy.choose(h, seat, rules, rng), rules);
    if (!r.ok) throw new Error(`playOut: ${seat} chose an illegal action (${r.violation.ruleId})`);
    h = r.value;
  }
  return h;
}
