import { useMemo } from 'react';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { setupSteps } from '@/engine/game/deal';
import type { SetupStepId } from '@/engine/game/types';
import { getRuleSet } from '@/engine/rules/registry';
import { TableView } from './TableView';
import { tableFromHand } from './tableFromHand';

const NAME: Record<Seat, string> = { east: 'East', south: 'South', west: 'West', north: 'North' };

/** The table as the rules engine leaves it after one setup step (engine-driven demonstrations). */
export function SetupStateView({
  seed,
  step,
  dealer,
}: {
  seed: number;
  step: SetupStepId;
  dealer: Seat;
}) {
  const s = useMemo(
    () =>
      setupSteps(
        { seed, dealer, roundWind: 'east', humanSeat: 'east' },
        getRuleSet('chinese-classical'),
      ).find((x) => x.id === step),
    [seed, dealer, step],
  );
  if (!s) return null;
  if (step === 'shuffle') {
    return (
      <p className="rounded-lg bg-jade-50 p-4 text-center">144 tiles, face down and mixed up.</p>
    );
  }
  const dice = s.dice;
  return (
    <div className="space-y-2">
      {dice && (
        <ul aria-label="Dice" className="flex flex-wrap justify-center gap-3 text-sm">
          {SEATS.filter((x) => dice[x]).map((x) => {
            const [a, b] = dice[x] ?? [0, 0];
            return (
              <li key={x} className="rounded bg-ivory-200 px-2 py-1">
                {NAME[x]} throws {a} + {b} = {a + b}
              </li>
            );
          })}
        </ul>
      )}
      <TableView
        table={tableFromHand(s.state, 'east', {
          labels: { east: 'You' },
          wallCount: !['buildWall', 'chooseDealer', 'assignSeats'].includes(step),
        })}
      />
    </div>
  );
}
