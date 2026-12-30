import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { ScoringUnit, Settlement, WinMethod } from '@/engine/rules/types';

const fmt = (n: number) => n.toLocaleString('en-GB');
const DEFAULT_NAME: Record<Seat, string> = {
  east: 'East',
  south: 'South',
  west: 'West',
  north: 'North',
};

/** Who pays whom after a win, and each player's change (Rules Reference "Settlement"). */
export function SettlementView({
  settlement,
  dealer,
  names = DEFAULT_NAME,
  unit = 'points',
  win,
}: {
  settlement: Settlement;
  dealer: Seat;
  names?: Record<Seat, string>;
  /** Faan rule sets have no dealer doubling and no settlement between losers. */
  unit?: ScoringUnit;
  /** How the hand was won, for the reason behind each half-shooter payment. */
  win?: { by: WinMethod; from?: Seat };
}) {
  const points = unit === 'points';
  const reason = (from: Seat) => {
    if (points || !win) return '';
    if (win.by === 'selfDraw') return ' (self-drawn win: everyone pays double)';
    if (from !== win.from) return ' (pays the base)';
    return win.by === 'robbingKong'
      ? ' (added the robbed Kong tile: pays double)'
      : ' (discarded the winning tile: pays double)';
  };
  return (
    <section aria-label="Settlement" className="space-y-2 rounded-lg bg-white p-3 text-sm">
      <h3 className="font-semibold">Who pays whom</h3>
      <ul className="space-y-0.5">
        {settlement.payments.map((p, i) => (
          <li key={i}>
            {names[p.from]} pays {names[p.to]} <strong>{fmt(p.amount)}</strong>
            {points &&
              (p.from === dealer || p.to === dealer) &&
              ' (doubled: the dealer is involved)'}
            {reason(p.from)}
          </li>
        ))}
      </ul>
      <table className="text-sm">
        <caption className="sr-only">Each player’s change</caption>
        <tbody>
          {SEATS.map((s) => (
            <tr key={s}>
              <th scope="row" className="pr-3 text-left font-normal">
                {names[s]}
                {s === dealer ? ' (dealer)' : ''}
              </th>
              <td className="text-right font-semibold">
                {settlement.deltas[s] > 0 ? '+' : ''}
                {fmt(settlement.deltas[s])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!points && (
        <p className="text-xs text-ink-700">
          Half-shooter payment: the player who gave up the winning tile pays double the base, the
          others pay the base. After a self-drawn win everyone pays double. Losers never pay each
          other.
        </p>
      )}
      {points && (
        <p className="text-xs text-ink-700">
          Every loser pays the winner; the losers then settle the differences between their own
          scores. Payments to or from the dealer are doubled.
        </p>
      )}
    </section>
  );
}
