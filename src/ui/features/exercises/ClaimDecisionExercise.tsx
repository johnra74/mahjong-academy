import { useState } from 'react';
import type { ClaimDecisionExercise as CD } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { SEAT_NAME } from '@/learning/engine/grade.game';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { TableView } from '@/ui/components/TableView';
import { Tile } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

const CLAIMS = [
  { id: 'chow', label: 'Chow' },
  { id: 'pung', label: 'Pung' },
  { id: 'kong', label: 'Kong' },
  { id: 'win', label: 'Win (Mahjong!)' },
  { id: 'pass', label: 'Pass' },
] as const;

/** A fresh discard: claim it (Chow, Pung, Kong, Win) or pass, or say who gets it (T109). */
export function ClaimDecisionExercise({ item, mode, onAnswer }: ExerciseProps<CD>) {
  const rules = useLessonRules();
  const [result, setResult] = useState<GradeResult | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const locked = result !== null && (mode === 'check' || result.correct);

  const submit = (id: string, r: GradeResult) => {
    if (locked) return;
    setChosen(id);
    setResult(r);
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  const btn = (picked: boolean) =>
    `rounded-lg border-2 px-4 py-2 font-semibold disabled:opacity-60 ${
      picked && result
        ? result.correct
          ? 'border-jade-600 bg-jade-50'
          : 'border-cinnabar-600 bg-cinnabar-50'
        : 'border-jade-600 bg-white text-jade-800'
    }`;

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      {item.table && <TableView table={item.table} />}
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-jade-50 p-3">
        <span className="font-semibold">{SEAT_NAME[item.discard.by]} discards:</span>
        <Tile tile={item.discard.tile} size="md" />
      </div>
      {!item.contest && (
        <div className="space-y-2">
          <p className="font-semibold">Your hand (you sit at {SEAT_NAME[item.seat]})</p>
          <ul aria-label="Your hand" className="flex flex-wrap gap-1">
            {item.hand.map((t, i) => (
              <li key={i}>
                <Tile tile={t} size="sm" />
              </li>
            ))}
          </ul>
          {item.exposed && item.exposed.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.exposed.map((m, i) => (
                <MeldView key={i} tiles={m} />
              ))}
            </div>
          )}
          <div role="group" aria-label="What do you do?" className="flex flex-wrap gap-2">
            {CLAIMS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={chosen === c.id}
                disabled={locked && chosen !== c.id}
                onClick={() =>
                  submit(c.id, grade(item, { kind: 'claimDecision', claim: c.id }, rules))
                }
                className={btn(chosen === c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {item.contest && (
        <div className="space-y-2">
          <ul className="space-y-2">
            {item.contest.map((c) => (
              <li key={c.seat} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {SEAT_NAME[c.seat]} calls{' '}
                  {c.claim === 'win'
                    ? '“Mahjong!”'
                    : `“${c.claim[0]?.toUpperCase() ?? ''}${c.claim.slice(1)}!”`}{' '}
                  with
                </span>
                <span className="flex flex-wrap gap-0.5">
                  {c.hand.length <= 4 ? (
                    c.hand.map((t, i) => <Tile key={i} tile={t} size="xs" />)
                  ) : (
                    <span>a complete hand</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div role="group" aria-label="Who gets the tile?" className="flex flex-wrap gap-2">
            {item.contest.map((c) => (
              <button
                key={c.seat}
                type="button"
                aria-pressed={chosen === c.seat}
                disabled={locked && chosen !== c.seat}
                onClick={() =>
                  submit(c.seat, grade(item, { kind: 'claimDecision', winner: c.seat }, rules))
                }
                className={btn(chosen === c.seat)}
              >
                {SEAT_NAME[c.seat]} gets it
              </button>
            ))}
          </div>
        </div>
      )}
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={item.successText}
        />
      )}
      {result && !result.correct && mode === 'exercise' && (
        <p className="text-sm text-ink-700">Choose again.</p>
      )}
    </div>
  );
}
