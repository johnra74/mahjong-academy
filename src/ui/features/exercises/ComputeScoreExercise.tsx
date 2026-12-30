import { useState } from 'react';
import type { ComputeScoreExercise as CS, ScoreStep } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { scoreLessonHand, shooterOf, stepsFor } from '@/learning/engine/grade.score';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { ScoreBreakdownView } from '@/ui/components/ScoreBreakdownView';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

const LABEL: Record<ScoreStep, string> = {
  basePoints: 'Base points',
  totalDoubles: 'Number of doubles',
  finalScore: 'Final score',
  faan: 'Faan',
  shooterPays: 'Paid by the player who gave up the tile',
};
/** Labels that differ for a rule set scored in faan. */
const FAAN_LABEL: Partial<Record<ScoreStep, string>> = { finalScore: 'Base payment' };
const SEAT = { east: 'East', south: 'South', west: 'West', north: 'North' } as const;
const HOW = {
  selfDraw: 'by drawing the winning tile (self-draw)',
  discard: 'on a discard',
  robbingKong: 'by robbing a Kong',
} as const;

/** Score a winning hand (T146): the learner fills in the asked numbers; hints reveal lines. */
export function ComputeScoreExercise({ item, mode, onAnswer }: ExerciseProps<CS>) {
  const rules = useLessonRules();
  const ask = item.ask ?? stepsFor(rules);
  const faan = rules.scoringUnit === 'faan';
  const label = (s: ScoreStep) =>
    s === 'shooterPays' && item.winBy === 'selfDraw'
      ? 'Paid by each other player'
      : (faan && FAAN_LABEL[s]) || LABEL[s];
  const [values, setValues] = useState<Partial<Record<ScoreStep, string>>>({});
  const [result, setResult] = useState<GradeResult | null>(null);
  const [lines, setLines] = useState(0);
  const locked = result !== null && (mode === 'check' || result.correct);
  const score = scoreLessonHand(item, rules);

  const check = () => {
    const answer = Object.fromEntries(
      ask.flatMap((s) =>
        values[s] !== undefined && values[s] !== '' ? [[s, Number(values[s])]] : [],
      ),
    );
    const r = grade(item, { kind: 'computeScore', ...answer }, rules);
    setResult(r);
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <p className="text-sm">
        {SEAT[item.seatWind]} wins {HOW[item.winBy]}
        {faan && item.winBy !== 'selfDraw' ? ` from ${SEAT[shooterOf(item)]}` : ''}. Prevailing
        wind: {SEAT[item.roundWind]}.
        {item.flags?.lastTile ? ' It was the last tile of the wall.' : ''}
        {item.flags?.looseTile ? ' It was the loose tile after a Kong.' : ''}
      </p>
      <div className="space-y-2 rounded-lg bg-jade-50 p-3">
        <ul aria-label="The concealed hand" className="flex flex-wrap justify-center gap-1">
          {item.hand.map((t, i) => (
            <li key={i}>
              <Tile
                tile={t}
                size="sm"
                {...(t === item.winningTile && i === item.hand.lastIndexOf(t)
                  ? { state: 'hint' as const }
                  : {})}
              />
            </li>
          ))}
        </ul>
        <p className="text-center text-xs text-ink-700">
          The highlighted tile is the winning tile.
        </p>
        {(item.exposed?.length || item.concealedKongs?.length) && (
          <div className="flex flex-wrap justify-center gap-3">
            {(item.exposed ?? []).map((m, i) => (
              <MeldView key={`e${i}`} tiles={m} />
            ))}
            {(item.concealedKongs ?? []).map((k, i) => (
              <MeldView key={`k${i}`} tiles={[k, k, k, k]} type="kong" concealed />
            ))}
          </div>
        )}
        {item.bonus && item.bonus.length > 0 && (
          <ul aria-label="Bonus tiles" className="flex flex-wrap justify-center gap-1">
            {item.bonus.map((t) => (
              <li key={t}>
                <Tile tile={t} size="xs" />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-4">
        {ask.map((s) => (
          <label key={s} className="flex flex-col text-sm font-semibold">
            {label(s)}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={values[s] ?? ''}
              disabled={locked}
              onChange={(e) => {
                setResult(null);
                setValues((v) => ({ ...v, [s]: e.target.value }));
              }}
              className="mt-1 w-32 rounded-md border border-ink-700/40 px-2 py-1 font-normal"
            />
          </label>
        ))}
      </div>
      {!locked && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={check}
            disabled={ask.some((s) => !values[s])}
            className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            Check my answer
          </button>
          <button
            type="button"
            onClick={() => setLines((n) => Math.min(n + 1, score.lines.length))}
            disabled={lines >= score.lines.length}
            className="rounded-md border border-gold-500 bg-gold-100 px-3 py-2 text-sm font-semibold text-gold-700 disabled:opacity-60"
          >
            <span aria-hidden="true">💡 </span>
            {lines === 0 ? 'Show the first line' : 'Show the next line'}
          </button>
        </div>
      )}
      {lines > 0 && !locked && (
        <ul aria-live="polite" aria-label="Lines revealed" className="space-y-1 text-sm">
          {score.lines.slice(0, lines).map((l, i) => (
            <li key={i} className="rounded-md bg-ivory-100 px-3 py-1">
              {l.label}:{' '}
              {l.faan !== undefined
                ? `${l.faan} faan`
                : l.points !== undefined
                  ? `${l.points} points`
                  : l.doubles !== undefined
                    ? `${l.doubles} double${l.doubles > 1 ? 's' : ''}`
                    : 'the limit'}
            </li>
          ))}
        </ul>
      )}
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={item.successText}
        />
      )}
      {locked && <ScoreBreakdownView score={score} label="The full working" />}
    </div>
  );
}
