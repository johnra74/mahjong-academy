import { useState } from 'react';
import type { Decomposition } from '@/engine/rules/types';
import { getKind } from '@/domain/tiles';
import type { IsHandCompleteExercise as HC, WinContext } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { handsOf } from '@/learning/engine/grade.hands';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { HandBreakdown } from '@/ui/components/HandBreakdown';
import { MeldView } from '@/ui/components/MeldView';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/** A hand with "Complete" and "Not complete" buttons; a correct "complete" shows the split. */
export function HandCompleteExercise({ item, mode, onAnswer }: ExerciseProps<HC>) {
  const rules = useLessonRules();
  const hands = handsOf(item);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<{ r: GradeResult; said: boolean } | null>(null);
  const [allRight, setAllRight] = useState(true);
  const [done, setDone] = useState(false);
  const h = hands[index];
  const last = index === hands.length - 1;
  const settled = result !== null && (mode === 'check' || result.r.correct);
  if (!h) return null;

  const answer = (complete: boolean) => {
    if (settled || done) return;
    const r = grade(item, { kind: 'isHandComplete', complete, index }, rules);
    setResult({ r, said: complete });
    const ok = allRight && r.correct;
    if (!r.correct) {
      setAllRight(false);
      if (mode === 'exercise') onAnswer({ correct: false, feedback: r.feedback });
    }
    if (last && (mode === 'check' || r.correct)) {
      setDone(true);
      onAnswer({ correct: mode === 'check' ? ok : true, feedback: r.feedback });
    }
  };

  const decompositions = (result?.r.revealed ?? []) as Decomposition[];
  const first = decompositions[0];
  const btn = 'rounded-lg border-2 px-5 py-2 font-semibold disabled:opacity-60';
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      {hands.length > 1 && (
        <p className="text-sm text-ink-700">
          Hand {index + 1} of {hands.length}
        </p>
      )}
      <ul
        aria-label="The hand"
        className="flex flex-wrap justify-center gap-1 rounded-lg bg-jade-50 p-3"
      >
        {h.hand.map((t, i) => (
          <li key={i}>
            <Tile tile={t} size="md" />
          </li>
        ))}
      </ul>
      {item.checkMinimum && h.win && <WinLine win={h.win} />}
      {h.exposed && h.exposed.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3">
          {h.exposed.map((m, i) => (
            <MeldView key={i} tiles={m} />
          ))}
        </div>
      )}
      <div
        role="group"
        aria-label={item.checkMinimum ? 'Is this a valid win?' : 'Is this hand complete?'}
        className="flex flex-wrap justify-center gap-2"
      >
        <button
          type="button"
          disabled={settled || done}
          onClick={() => answer(true)}
          className={`${btn} border-jade-600 bg-white text-jade-800`}
        >
          {item.checkMinimum ? 'Valid win' : 'Complete'}
        </button>
        <button
          type="button"
          disabled={settled || done}
          onClick={() => answer(false)}
          className={`${btn} border-jade-600 bg-white text-jade-800`}
        >
          {item.checkMinimum ? 'Not a valid win' : 'Not complete'}
        </button>
      </div>
      {result && (
        <FeedbackBanner
          correct={result.r.correct}
          feedback={result.r.feedback}
          successText={done ? item.successText : undefined}
        />
      )}
      {result && first && (result.r.correct || mode === 'check') && (
        <HandBreakdown decomposition={first} />
      )}
      {decompositions.length > 1 && result?.r.correct && (
        <p className="text-center text-sm text-ink-700">
          This hand can be split in {decompositions.length} different ways. Any one is enough to
          win.
        </p>
      )}
      {settled && !done && (
        <button
          type="button"
          onClick={() => {
            setIndex(index + 1);
            setResult(null);
          }}
          className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
        >
          Next hand
        </button>
      )}
    </div>
  );
}

const SEAT = { east: 'East', south: 'South', west: 'West', north: 'North' } as const;
const HOW = {
  selfDraw: 'by drawing the winning tile (self-draw)',
  discard: 'on a discard',
  robbingKong: 'by robbing a Kong',
} as const;

/** How a "valid win or not" hand was won: everything its faan depend on. */
function WinLine({ win }: { win: WinContext }) {
  return (
    <div className="space-y-2 text-center text-sm">
      <p>
        {SEAT[win.seatWind]} completes the hand {HOW[win.winBy]} with the{' '}
        {getKind(win.winningTile).nameEn}. Prevailing wind: {SEAT[win.roundWind]}.
        {win.bonus && win.bonus.length > 0 ? '' : ' No Flowers or Seasons.'}
      </p>
      {win.bonus && win.bonus.length > 0 && (
        <ul aria-label="Bonus tiles" className="flex justify-center gap-1">
          {win.bonus.map((t) => (
            <li key={t}>
              <Tile tile={t} size="xs" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
