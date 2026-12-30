import { SEATS } from '@/domain/tiles';
import { seatWindOf } from '@/engine/game/seats';
import type { Seat } from '@/domain/tiles';
import type { TableDemoState, TableHighlight } from '@/learning/content/types';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { MeldView } from './MeldView';
import { Tile } from './Tile';
import { TILE_ENTER } from './tileMotion';

const SEAT_NAME: Record<Seat, string> = {
  east: 'East',
  south: 'South',
  west: 'West',
  north: 'North',
};
const MAX_BACKS = 5;

/**
 * A picture of the Mahjong table for lessons (FR-032 elements, static version for US1): four seats
 * labelled with their winds, the dealer marker, the wall as four sides, discards and exposed sets,
 * with highlighted parts called out in words, not only color. A discard or a newly exposed set
 * appears with a short animation (none with reduced motion).
 */
export function TableView({
  table,
  viewHand,
}: {
  table: TableDemoState;
  /** Replaces the viewing seat's hand (for an interactive rack). */ viewHand?: ReactNode;
}) {
  const view = table.viewSeat ?? 'east';
  const start = SEATS.indexOf(view);
  // Turn order is anticlockwise seen from above: the next seat sits on your right.
  const [bottom, right, top, left] = [0, 1, 2, 3].map((i) => SEATS[(start + i) % 4] as Seat) as [
    Seat,
    Seat,
    Seat,
    Seat,
  ];
  const hl = new Set<TableHighlight>(table.highlight ?? []);
  const wallRemaining =
    typeof table.wall === 'object' ? table.wall.remaining : table.wall ? 144 : undefined;

  const seat = (s: Seat, place: 'top' | 'left' | 'right' | 'bottom') => (
    <SeatPanel
      key={s}
      seat={s}
      table={table}
      hl={hl}
      place={place}
      isView={s === view}
      {...(s === view && viewHand ? { handSlot: viewHand } : {})}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <figure aria-label="Mahjong table" className="mx-auto w-full max-w-2xl">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] gap-1.5 rounded-2xl bg-jade-800 p-2 sm:gap-3 sm:p-4">
          <div />
          {seat(top, 'top')}
          <div />
          {seat(left, 'left')}
          <div
            className={`relative grid min-h-28 place-items-center rounded-lg border-4 p-2 ${
              hl.has('wall') ? 'border-gold-500 ring-4 ring-gold-500' : 'border-ivory-300/70'
            }`}
          >
            {table.wall !== undefined && table.wall !== false && (
              <div className="text-center text-ivory-50">
                <p
                  className={`text-sm font-semibold ${hl.has('wall') ? 'rounded bg-gold-500 px-2 text-ink-900' : ''}`}
                >
                  {hl.has('wall') ? '★ The wall' : 'Wall'}
                </p>
                {wallRemaining !== undefined && (
                  <p className="text-xs">{wallRemaining} tiles left</p>
                )}
              </div>
            )}
            {table.wall === undefined && <p className="text-xs text-ivory-100">Table</p>}
          </div>
          {seat(right, 'right')}
          <div />
          {seat(bottom, 'bottom')}
          <div />
        </div>
      </figure>
    </MotionConfig>
  );
}

function SeatPanel({
  seat,
  table,
  hl,
  place,
  isView,
  handSlot,
}: {
  seat: Seat;
  table: TableDemoState;
  hl: Set<TableHighlight>;
  place: string;
  isView: boolean;
  handSlot?: ReactNode;
}) {
  const data = table.seats?.[seat] ?? {};
  const dealer = table.dealer === seat;
  // Seats are named by their wind for this hand: the dealer is always East (CC-SEATS).
  const wind = SEAT_NAME[table.dealer ? seatWindOf(seat, table.dealer) : seat];
  const turn = table.turn === seat;
  const highlighted = hl.has(seat);
  const callout = (part: TableHighlight, label: string) =>
    hl.has(part) ? (
      <span className="rounded bg-gold-500 px-1.5 text-[0.7rem] font-bold text-ink-900">
        ★ {label}
      </span>
    ) : null;
  const hand = data.hand;
  return (
    <section
      aria-label={`${data.label ? `${data.label}, ${wind}` : wind} seat${dealer ? ', dealer' : ''}${turn ? (isView ? ', your turn' : ', their turn') : ''}`}
      data-place={place}
      className={`min-w-0 space-y-1 rounded-lg bg-jade-700/60 p-1.5 text-ivory-50 sm:p-2 ${
        highlighted || turn ? 'ring-4 ring-gold-500' : ''
      }`}
    >
      <p className="flex flex-wrap items-center gap-1 text-xs font-semibold sm:text-sm">
        <span className={hl.has('winds') ? 'rounded bg-gold-500 px-1 text-ink-900' : ''}>
          {wind}
        </span>
        {data.label && <span className="font-normal">({data.label})</span>}
        {dealer && (
          <span
            className={`rounded px-1 text-[0.7rem] ${hl.has('dealer') ? 'bg-gold-500 text-ink-900' : 'bg-cinnabar-600'}`}
          >
            Dealer
          </span>
        )}
        {turn && (
          <span className="rounded bg-gold-500 px-1 text-[0.7rem] font-bold text-ink-900">
            {isView ? '▶ Your turn' : '▶ Their turn'}
          </span>
        )}
      </p>
      {handSlot}
      {!handSlot && hand !== undefined && (
        <div>
          {callout('hands', 'Hand')}
          {typeof hand === 'number' ? (
            <div className="flex flex-wrap items-center gap-0.5">
              {Array.from({ length: Math.min(hand, MAX_BACKS) }, (_, i) => (
                <Tile key={i} faceDown size="xs" />
              ))}
              <span className="ml-1 text-[0.7rem]">{hand} tiles</span>
            </div>
          ) : (
            <ul aria-label={isView ? 'Your hand' : 'Hand'} className="flex flex-wrap gap-0.5">
              {hand.map((t, i) => (
                <li key={i}>
                  <Tile tile={t} size="xs" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {data.melds && data.melds.length > 0 && (
        <div>
          {callout('melds', 'Exposed sets')}
          <div className="flex flex-wrap gap-1">
            <AnimatePresence initial={false}>
              {data.melds.map((m, i) => (
                <motion.div key={i} {...TILE_ENTER}>
                  <MeldView tiles={m} size="xs" showLabel={false} wrap />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
      {data.discards && data.discards.length > 0 && (
        <div>
          {callout('discards', 'Discards')}
          <ul aria-label="Discards" className="flex flex-wrap gap-px">
            <AnimatePresence initial={false}>
              {data.discards.map((t, i) => (
                <motion.li key={i} {...TILE_ENTER}>
                  <Tile tile={t} size="xs" />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
      {data.bonus && data.bonus.length > 0 && (
        <ul aria-label="Bonus tiles" className="flex flex-wrap gap-px">
          {data.bonus.map((t, i) => (
            <li key={i}>
              <Tile tile={t} size="xs" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
