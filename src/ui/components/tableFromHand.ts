import { SEATS, kindOf, sortTiles } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { HandState } from '@/engine/game/types';
import type { TableDemoState } from '@/learning/content/types';

/**
 * A live hand seen from one seat (FR-032): that seat's tiles face up, everyone else's face down
 * as a count, plus every seat's discards, exposed sets and bonus tiles, and the live-wall count.
 */
export function tableFromHand(
  state: HandState,
  viewSeat: Seat,
  opts: {
    /** False: draw the wall without a tile count (before it is broken). */ wallCount?: boolean;
    labels?: Partial<Record<Seat, string>>;
  } = {},
): TableDemoState {
  const seats: NonNullable<TableDemoState['seats']> = {};
  for (const s of SEATS) {
    const p = state.players[s];
    const label = opts.labels?.[s];
    seats[s] = {
      ...(label ? { label } : {}),
      hand: s === viewSeat ? sortTiles(p.concealed).map(kindOf) : p.concealed.length,
      // A claimed discard has moved into the claimer's set.
      discards: p.discards.filter((_, i) => !p.taken.includes(i)).map(kindOf),
      melds: p.melds.map((m) => m.tiles.map(kindOf)),
      bonus: p.bonus.map(kindOf),
    };
  }
  return {
    viewSeat,
    dealer: state.dealer,
    wall: opts.wallCount === false ? true : { remaining: state.wall.live.length },
    seats,
    ...(state.phase === 'ended' || state.phase === 'dealing' ? {} : { turn: state.turn }),
  };
}
