import type { Seat } from '@/domain/tiles';
import type { GameAction, HandState } from '@/engine/game/types';
import type { RuleSet } from '@/engine/rules/types';

/** A computer player (contracts/game-engine.md). `choose` must return one of legalActions. */
export interface OpponentPolicy {
  id: string;
  choose: (state: HandState, seat: Seat, rules: RuleSet, rng: () => number) => GameAction;
}

/** What a seat can see besides its own hand: every discard still on the table and every set. */
export function visibleTo(state: HandState, seat: Seat) {
  return Object.values(state.players).flatMap((p) => [
    ...p.discards.filter((_, i) => !p.taken.includes(i)),
    ...(p.seat === seat ? [] : p.melds.flatMap((m) => m.tiles)),
  ]);
}
