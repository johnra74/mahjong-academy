import { useMemo, useState } from 'react';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { createRng, shuffle } from '@/engine/game/rng';
import type { SetupStep } from '@/engine/game/types';
import type { SetupStepExercise as SS } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { SEAT_NAME, STEP_LABEL, exerciseSteps } from '@/learning/engine/grade.game';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { TableView } from '@/ui/components/TableView';
import { tableFromHand } from '@/ui/components/tableFromHand';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/**
 * Set up a table step by step (FR-026, T108). The learner picks the next step from a jumbled list;
 * at "Choose the dealer" they also pick the seat with the highest dice. After each correct step
 * the table shows the engine's state at that point.
 */
export function SetupSimulationExercise({ item, mode, onAnswer }: ExerciseProps<SS>) {
  const rules = useLessonRules();
  const steps = useMemo(() => exerciseSteps(item), [item]);
  const menu = useMemo(
    () => shuffle(item.steps, createRng(item.seed + 1)),
    [item.steps, item.seed],
  );
  const [position, setPosition] = useState(0);
  const [shown, setShown] = useState<SetupStep | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [picking, setPicking] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [locked, setLocked] = useState(false);
  const done = position >= steps.length;
  const expected = steps[position];

  const answer = (choice: SetupStep['id'], seat?: Seat) => {
    if (done || locked) return;
    if (choice === 'chooseDealer' && expected?.id === 'chooseDealer' && !seat) {
      setPicking(true);
      setResult(null);
      return;
    }
    const r = grade(
      item,
      { kind: 'setupStep', position, choice, ...(seat ? { seat } : {}) },
      rules,
    );
    setResult(r);
    if (!r.correct) {
      setMistakes((m) => m + 1);
      if (mode === 'check') setLocked(true);
      onAnswer({ correct: false, feedback: r.feedback });
      return;
    }
    setPicking(false);
    setShown(r.revealed as SetupStep);
    const next = position + 1;
    setPosition(next);
    if (next >= steps.length)
      onAnswer({ correct: mode === 'exercise' || mistakes === 0, feedback: r.feedback });
  };

  const dice = expected?.id === 'chooseDealer' ? expected.dice : undefined;
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <p className="text-sm text-ink-700">
        Step {Math.min(position + 1, steps.length)} of {steps.length}
        {done ? ': all done' : ''}
      </p>
      {shown && (
        <div className="space-y-2">
          <p className="font-semibold">After: {STEP_LABEL[shown.id]}</p>
          {shown.id === 'shuffle' ? (
            <p className="rounded-lg bg-jade-50 p-3">
              144 tiles, face down and mixed up, ready to build the wall.
            </p>
          ) : (
            <TableView
              table={tableFromHand(shown.state, 'east', {
                labels: { east: 'You' },
                wallCount:
                  shown.id !== 'buildWall' &&
                  shown.id !== 'chooseDealer' &&
                  shown.id !== 'assignSeats',
              })}
            />
          )}
        </div>
      )}
      {!done && !locked && !picking && (
        <div role="group" aria-label="What happens next?" className="space-y-2">
          <p className="font-semibold">What happens next?</p>
          <div className="flex flex-wrap gap-2">
            {menu.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => answer(id)}
                disabled={steps.findIndex((s) => s.id === id) < position}
                className="rounded-lg border-2 border-jade-600 bg-white px-4 py-2 font-semibold text-jade-800 disabled:border-ivory-300 disabled:text-ink-700 disabled:line-through"
              >
                {STEP_LABEL[id]}
              </button>
            ))}
          </div>
        </div>
      )}
      {picking && dice && (
        <div role="group" aria-label="Who is the dealer?" className="space-y-2">
          <p className="font-semibold">
            Everyone throws two dice. Who threw highest and becomes the dealer?
          </p>
          <div className="flex flex-wrap gap-2">
            {SEATS.map((s) => {
              const [a, b] = dice[s] ?? [0, 0];
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => answer('chooseDealer', s)}
                  className="rounded-lg border-2 border-jade-600 bg-white px-4 py-2 text-left font-semibold text-jade-800"
                >
                  {SEAT_NAME[s]} player: {a} + {b} = {a + b}
                </button>
              );
            })}
          </div>
        </div>
      )}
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
