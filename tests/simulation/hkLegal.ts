import { SEATS, tileId } from '@/domain/tiles';
import type { Seat, TileKindId } from '@/domain/tiles';
import { evaluateHand } from '@/engine/game/evaluateWin';
import type { HandState } from '@/engine/game/types';
import { hongKong as rules } from '@/engine/rulesets/hong-kong';
import type { WaitIsLegal } from './metrics';

/** A wait makes a legal win if the hand it completes is worth the minimum, either way it is won. */
export const hkWaitIsLegal: WaitIsLegal = (s: HandState, seat: Seat, kind: TileKindId) => {
  const t = tileId(kind, 3);
  const held = [...s.players[seat].concealed, t];
  const by = s.lastDiscard?.by ?? SEATS.find((x) => x !== seat);
  return (
    evaluateHand(s, seat, 'discard', held, t, rules, by).meetsMinimum ||
    evaluateHand(s, seat, 'selfDraw', held, t, rules).meetsMinimum
  );
};
