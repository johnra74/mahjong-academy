import { useState } from 'react';
import { GROUP_LABELS } from '@/domain/tiles';
import type { IdentifyCategoryExercise as IC } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/** A large tile with one button per category; the tiles are asked one at a time. */
export function IdentifyCategoryExercise({ item, mode, onAnswer }: ExerciseProps<IC>) {
  const rules = useLessonRules();
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [allRight, setAllRight] = useState(true);
  const [done, setDone] = useState(false);
  const tile = item.tiles[index];
  const last = index === item.tiles.length - 1;
  const settled = result !== null && (mode === 'check' || result.correct);

  const finish = (ok: boolean) => {
    setDone(true);
    onAnswer({ correct: ok, feedback: result?.feedback ?? [] });
  };

  const choose = (group: (typeof item.options)[number]) => {
    if (!tile || settled || done) return;
    const r = grade(item, { kind: 'identifyCategory', tile, group }, rules);
    setResult(r);
    const ok = allRight && r.correct;
    if (!r.correct) setAllRight(false);
    if (mode === 'exercise' && !r.correct) onAnswer({ correct: false, feedback: r.feedback });
    if (last && (mode === 'check' || r.correct)) {
      setDone(true);
      onAnswer({ correct: mode === 'check' ? ok : true, feedback: r.feedback });
    }
  };

  const next = () => {
    if (last) return finish(allRight);
    setIndex(index + 1);
    setResult(null);
  };

  if (!tile) return null;
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      {item.tiles.length > 1 && (
        <p className="text-sm text-ink-700">
          Tile {index + 1} of {item.tiles.length}
        </p>
      )}
      <div className="flex justify-center">
        <Tile
          tile={tile}
          size="xl"
          {...(result
            ? { state: result.correct ? ('correct' as const) : ('incorrect' as const) }
            : {})}
        />
      </div>
      <div
        role="group"
        aria-label="Choose a category"
        className="flex flex-wrap justify-center gap-2"
      >
        {item.options.map((g) => (
          <button
            key={g}
            type="button"
            disabled={settled || done}
            onClick={() => choose(g)}
            className="rounded-lg border-2 border-jade-600 bg-white px-4 py-2 font-semibold text-jade-800 enabled:hover:bg-jade-50 disabled:opacity-60"
          >
            {GROUP_LABELS[g]}
          </button>
        ))}
      </div>
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={done ? item.successText : undefined}
        />
      )}
      {settled && !done && (
        <button
          type="button"
          onClick={next}
          className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
        >
          Next tile
        </button>
      )}
    </div>
  );
}
