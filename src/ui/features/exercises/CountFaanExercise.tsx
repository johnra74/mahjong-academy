import { useState } from 'react';
import type { CountFaanExercise as CF } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { patternName } from '@/learning/engine/grade.faan';
import { scoreLessonHand } from '@/learning/engine/grade.score';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { ScoreBreakdownView } from '@/ui/components/ScoreBreakdownView';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import { useLessonRules } from '@/ui/state/contexts';
import type { ExerciseProps } from './types';

const SEAT = { east: 'East', south: 'South', west: 'West', north: 'North' } as const;
const HOW = {
  selfDraw: 'by drawing the winning tile (self-draw)',
  discard: 'on a discard',
  robbingKong: 'by robbing a Kong',
} as const;

/**
 * Count a Hong Kong hand's faan (feature 002): pick the patterns that apply (toggle chips), enter
 * the total, then Check. Works with the keyboard alone and at 320 px.
 */
export function CountFaanExercise({ item, mode, onAnswer }: ExerciseProps<CF>) {
  const rules = useLessonRules();
  const [picked, setPicked] = useState<string[]>([]);
  const [total, setTotal] = useState('');
  const [result, setResult] = useState<GradeResult | null>(null);
  const locked = result !== null && (mode === 'check' || result.correct);
  const score = scoreLessonHand(item, rules);

  const toggle = (id: string) => {
    setResult(null);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const check = () => {
    const r = grade(item, { kind: 'countFaan', patterns: picked, faan: Number(total) }, rules);
    setResult(r);
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <p className="text-sm">
        {SEAT[item.seatWind]} wins {HOW[item.winBy]}. Prevailing wind: {SEAT[item.roundWind]}.
        {item.bonus && item.bonus.length > 0 ? '' : ' No Flowers or Seasons.'}
        {item.flags?.lastTile ? ' It was the last tile of the wall.' : ''}
        {item.flags?.looseTile ? ' It was the replacement tile after a Kong.' : ''}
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
        {((item.exposed?.length ?? 0) > 0 || (item.concealedKongs?.length ?? 0) > 0) && (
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
      <fieldset className="space-y-2" disabled={locked}>
        <legend className="text-sm font-semibold">1. Which patterns does this hand have?</legend>
        <div className="flex flex-wrap gap-2">
          {item.choices.map((id) => {
            const on = picked.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(id)}
                className={`rounded-full border-2 px-3 py-1 text-sm font-semibold ${on ? 'border-jade-700 bg-jade-700 text-white' : 'border-jade-600 bg-white text-jade-800'}`}
              >
                {on && <span aria-hidden="true">✓ </span>}
                {patternName(id)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="flex flex-col text-sm font-semibold">
        2. Total faan
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={total}
          disabled={locked}
          onChange={(e) => {
            setResult(null);
            setTotal(e.target.value);
          }}
          className="mt-1 w-32 rounded-md border border-ink-700/40 px-2 py-1 font-normal"
        />
      </label>
      {!locked && (
        <button
          type="button"
          onClick={check}
          disabled={total === ''}
          className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          Check my answer
        </button>
      )}
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={item.successText}
        />
      )}
      {locked && <ScoreBreakdownView score={score} label="The full count" />}
    </div>
  );
}
