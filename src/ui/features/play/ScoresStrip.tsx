import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { seatWindOf } from '@/engine/game/seats';
import { PLAYER_NAME } from '@/ui/features/practice/labels';

const WIND: Record<Seat, string> = { east: 'East', south: 'South', west: 'West', north: 'North' };
const fmt = (n: number) => n.toLocaleString('en-GB');

/** The running totals, with each player's seat wind for the hand (FR-037a). */
export function ScoresStrip({
  scores,
  dealer,
  label = 'Running scores',
  change,
}: {
  scores: Record<Seat, number>;
  dealer: Seat;
  label?: string;
  /** This hand's change, shown beside each total. */
  change?: Record<Seat, number>;
}) {
  return (
    <section aria-label={label} className="rounded-lg bg-white p-2">
      <h2 className="sr-only">{label}</h2>
      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {SEATS.map((s) => (
          <li key={s} className="rounded-md bg-ivory-100 px-2 py-1">
            <span className="font-semibold">{PLAYER_NAME[s]}</span>{' '}
            <span className="text-xs text-ink-700">
              ({WIND[seatWindOf(s, dealer)]}
              {s === dealer ? ', dealer' : ''})
            </span>
            <span className="block font-semibold">
              {fmt(scores[s])}
              {change && change[s] !== 0 && (
                <span className="ml-1 text-xs font-normal">
                  ({change[s] > 0 ? '+' : ''}
                  {fmt(change[s])})
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export { WIND };
