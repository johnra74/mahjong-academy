import { useState } from 'react';
import type { MultipleChoiceExercise as MC } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { Tile } from '@/ui/components/Tile';
import { DemoStateView } from '@/ui/components/DemoStateView';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

export function MultipleChoiceExercise({ item, mode, onAnswer }: ExerciseProps<MC>) {
  const rules = useLessonRules();
  const [chosen, setChosen] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const locked = result !== null && (mode === 'check' || result.correct);

  const choose = (id: string) => {
    if (locked) return;
    const r = grade(item, { kind: 'multipleChoice', optionId: id }, rules);
    setChosen(id);
    setResult(r);
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-ink-900">
        <MarkupText text={item.prompt} />
      </p>
      {item.visual && <DemoStateView state={item.visual} size="md" />}
      <fieldset>
        <legend className="sr-only">Choose one answer</legend>
        <div className="grid gap-2">
          {item.options.map((o) => {
            const picked = chosen === o.id;
            const mark = picked && result ? (result.correct ? 'correct' : 'incorrect') : undefined;
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={picked}
                disabled={locked && !picked}
                onClick={() => choose(o.id)}
                className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left font-medium ${
                  mark === 'correct'
                    ? 'border-jade-600 bg-jade-50'
                    : mark === 'incorrect'
                      ? 'border-cinnabar-600 bg-cinnabar-50'
                      : 'border-ivory-300 bg-white hover:border-jade-500'
                } disabled:opacity-60`}
              >
                {mark && <span aria-hidden="true">{mark === 'correct' ? '✓' : '✕'}</span>}
                {o.tiles && (
                  <span className="flex gap-1">
                    {o.tiles.map((t, i) => (
                      <Tile key={i} tile={t} size="sm" />
                    ))}
                  </span>
                )}
                <span>
                  <MarkupText text={o.text} />
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={item.successText}
        />
      )}
    </div>
  );
}
