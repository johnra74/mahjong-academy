import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';

/** The next seat in turn order (play goes counter-clockwise: E → S → W → N; CC-TURN-ORDER). */
export function nextSeat(s: Seat): Seat {
  return SEATS[(SEATS.indexOf(s) + 1) % 4] as Seat;
}

/** The four seats in turn order, starting with `from`. */
export function seatsFrom(from: Seat): Seat[] {
  const i = SEATS.indexOf(from);
  return [0, 1, 2, 3].map((n) => SEATS[(i + n) % 4] as Seat);
}

/** A seat's wind for this hand: the dealer is East and the others follow in turn order. */
export function seatWindOf(seat: Seat, dealer: Seat): Seat {
  return SEATS[(SEATS.indexOf(seat) - SEATS.indexOf(dealer) + 4) % 4] as Seat;
}
