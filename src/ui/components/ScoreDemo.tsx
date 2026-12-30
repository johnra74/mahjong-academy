import type { Seat } from '@/domain/tiles';
import type { ScoredHand } from '@/learning/content/types';
import { scoreLessonHand, settleLessonHand, shooterOf } from '@/learning/engine/grade.score';
import { useLessonRules } from '@/ui/state/contexts';
import { MeldView } from './MeldView';
import { ScoreBreakdownView } from './ScoreBreakdownView';
import { SettlementView } from './SettlementView';
import { Tile } from './Tile';

const SEAT = { east: 'East', south: 'South', west: 'West', north: 'North' } as const;
const HOW = {
  selfDraw: 'by self-draw',
  discard: 'on a discard',
  robbingKong: 'by robbing a Kong',
} as const;

/** A lesson's winning hand with the engine's score (and settlement) beside it. */
export function ScoreDemo({
  scored,
  stepped = false,
  losers,
}: {
  scored: ScoredHand;
  stepped?: boolean;
  losers?: Partial<Record<Seat, number>>;
}) {
  const rules = useLessonRules();
  const score = scoreLessonHand(scored, rules);
  return (
    <div className="space-y-3">
      <p className="text-center text-sm">
        {SEAT[scored.seatWind]} wins {HOW[scored.winBy]}. Prevailing wind: {SEAT[scored.roundWind]}.
      </p>
      <div className="flex flex-wrap items-end justify-center gap-3">
        <ul aria-label="Concealed tiles" className="flex flex-wrap justify-center gap-1">
          {scored.hand.map((t, i) => (
            <li key={i}>
              <Tile tile={t} size="sm" />
            </li>
          ))}
        </ul>
        {(scored.exposed ?? []).map((m, i) => (
          <MeldView key={`e${i}`} tiles={m} size="sm" claimedIndex={0} />
        ))}
        {(scored.concealedKongs ?? []).map((k, i) => (
          <MeldView key={`k${i}`} tiles={[k, k, k, k]} type="kong" concealed size="sm" />
        ))}
        {scored.bonus && scored.bonus.length > 0 && (
          <ul aria-label="Bonus tiles" className="flex gap-1">
            {scored.bonus.map((t) => (
              <li key={t}>
                <Tile tile={t} size="xs" />
              </li>
            ))}
          </ul>
        )}
      </div>
      <ScoreBreakdownView score={score} stepped={stepped} />
      {losers && (
        <SettlementView
          settlement={settleLessonHand(scored, losers, rules)}
          dealer="east"
          unit={rules.scoringUnit}
          win={{
            by: scored.winBy,
            ...(scored.winBy !== 'selfDraw' && rules.scoringUnit === 'faan'
              ? { from: shooterOf(scored) }
              : {}),
          }}
        />
      )}
    </div>
  );
}
