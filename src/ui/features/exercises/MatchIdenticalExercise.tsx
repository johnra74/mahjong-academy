import { useState } from 'react';
import type { MatchIdenticalExercise as MI } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/** A face-up grid: select two tiles to pair them; mismatches are explained. */
export function MatchIdenticalExercise({ item, mode, onAnswer }: ExerciseProps<MI>) {
  const rules = useLessonRules();
  const [picked, setPicked] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<GradeResult | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const done = matched.size === item.tiles.length;

  const select = (i: number) => {
    if (done || matched.has(i)) return;
    if (picked === null || picked === i) {
      setPicked(picked === i ? null : i);
      return;
    }
    const a = item.tiles[picked];
    const b = item.tiles[i];
    if (!a || !b) return;
    const r = grade(item, { kind: 'matchIdentical', a, b }, rules);
    setResult(r);
    setPicked(null);
    if (r.correct) {
      const next = new Set(matched).add(picked).add(i);
      setMatched(next);
      if (next.size === item.tiles.length)
        onAnswer({ correct: mode === 'exercise' || mistakes === 0, feedback: r.feedback });
    } else {
      setMistakes((m) => m + 1);
      if (mode === 'exercise') onAnswer({ correct: false, feedback: r.feedback });
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <p className="text-sm text-ink-700">
        {matched.size / 2} of {item.tiles.length / 2} pairs found
      </p>
      <ul
        aria-label="Tiles to match"
        className="grid grid-cols-4 justify-items-center gap-2 sm:grid-cols-6"
      >
        {item.tiles.map((t, i) => (
          <li key={i}>
            <Tile
              tile={t}
              size="md"
              interactive={!matched.has(i)}
              selected={picked === i}
              {...(matched.has(i) ? { state: 'correct' as const } : {})}
              onActivate={() => select(i)}
            />
          </li>
        ))}
      </ul>
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={done ? item.successText : undefined}
        />
      )}
    </div>
  );
}
