import { useState } from 'react';
import { TILE_KINDS } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import type { FindWaitsExercise as FW } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { Tile } from '@/ui/components/Tile';
import type { TileState } from '@/ui/components/Tile';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

const PICKER = [
  {
    label: 'Characters',
    kinds: TILE_KINDS.filter((k) => k.category === 'suit' && k.suit === 'characters'),
  },
  {
    label: 'Bamboo',
    kinds: TILE_KINDS.filter((k) => k.category === 'suit' && k.suit === 'bamboo'),
  },
  { label: 'Dots', kinds: TILE_KINDS.filter((k) => k.category === 'suit' && k.suit === 'dots') },
  { label: 'Honors', kinds: TILE_KINDS.filter((k) => k.category === 'honor') },
];

interface Revealed {
  waits: TileKindId[];
  type: 'single' | 'multiple';
  missed: TileKindId[];
  wrong: TileKindId[];
}

/** A 13-tile hand and a picker of all 34 kinds: choose every tile that would complete the hand. */
export function FindWaitsExercise({ item, mode, onAnswer }: ExerciseProps<FW>) {
  const rules = useLessonRules();
  const [picked, setPicked] = useState<TileKindId[]>([]);
  const [result, setResult] = useState<GradeResult | null>(null);
  const revealed = result?.revealed as Revealed | undefined;
  const locked = result !== null && (mode === 'check' || result.correct);

  const toggle = (k: TileKindId) => {
    if (locked) return;
    setResult(null);
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  };

  const check = () => {
    const r = grade(item, { kind: 'findWaits', kinds: picked }, rules);
    setResult(r);
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  const stateOf = (k: TileKindId): TileState | undefined => {
    if (!revealed) return undefined;
    if (revealed.waits.includes(k))
      return picked.includes(k) ? 'correct' : locked ? 'hint' : undefined;
    return picked.includes(k) ? 'incorrect' : undefined;
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <ul
        aria-label="The hand"
        className="flex flex-wrap justify-center gap-1 rounded-lg bg-jade-50 p-3"
      >
        {item.hand.map((t, i) => (
          <li key={i}>
            <Tile tile={t} size="md" />
          </li>
        ))}
      </ul>
      {item.exposed && item.exposed.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3">
          {item.exposed.map((m, i) => (
            <MeldView key={i} tiles={m} />
          ))}
        </div>
      )}
      <fieldset className="space-y-2">
        <legend className="font-semibold">
          Which tiles would complete this hand? Choose all that apply.
        </legend>
        {PICKER.map((row) => (
          <div key={row.label}>
            <p className="text-xs font-semibold text-ink-700">{row.label}</p>
            <ul aria-label={`${row.label} to choose from`} className="flex flex-wrap gap-1 pt-1">
              {row.kinds.map((k) => {
                const st = stateOf(k.id);
                return (
                  <li key={k.id}>
                    <Tile
                      tile={k.id}
                      size="sm"
                      interactive
                      selected={picked.includes(k.id)}
                      onActivate={() => toggle(k.id)}
                      {...(st ? { state: st } : {})}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </fieldset>
      {!locked && (
        <button
          type="button"
          onClick={check}
          disabled={picked.length === 0}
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
      {result && !result.correct && mode === 'exercise' && (
        <p className="text-sm text-ink-700">
          Change your choices and check again. Tiles marked ✕ would not complete the hand.
        </p>
      )}
    </div>
  );
}
