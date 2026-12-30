import { useState } from 'react';
import { describeTile } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import type { ChooseDiscardExercise as CD } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { Tile } from '@/ui/components/Tile';
import { TileRack } from '@/ui/components/TileRack';
import type { RackItem } from '@/ui/components/TileRack';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/**
 * One discard decision (US6 scenario 2): a 14-tile hand in a rack, with the table context the
 * learner should weigh (discards, opponents' exposed sets). Select a tile, then discard it.
 */
export function ChooseDiscardExercise({ item, mode, onAnswer }: ExerciseProps<CD>) {
  const rules = useLessonRules();
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [tried, setTried] = useState<TileKindId[]>([]);
  const locked = result !== null && (mode === 'check' || result.correct);
  const best = (result?.revealed as { best?: TileKindId[] } | undefined)?.best ?? [];

  const keyOf = (i: number) => `${item.hand[i] ?? ''}-${i}`;
  const kindAt = (key: string) => item.hand[Number(key.slice(key.lastIndexOf('-') + 1))];
  const chosenKind = selected ? kindAt(selected) : undefined;

  const items: RackItem[] = item.hand.map((k, i) => {
    const key = keyOf(i);
    const state =
      result && key === selected
        ? result.correct
          ? 'correct'
          : 'incorrect'
        : locked && !result?.correct && best.includes(k)
          ? 'hint'
          : undefined;
    return state ? { key, tile: k, state } : { key, tile: k };
  });

  const discard = () => {
    if (!chosenKind || locked) return;
    const r = grade(item, { kind: 'chooseDiscard', tile: chosenKind }, rules);
    setResult(r);
    if (!r.correct) setTried((t) => (t.includes(chosenKind) ? t : [...t, chosenKind]));
    onAnswer({ correct: r.correct, feedback: r.feedback });
  };

  const select = (key: string) => {
    if (locked) return;
    setSelected(key);
    setResult(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      {item.discards && item.discards.length > 0 && (
        <section aria-label="Discards on the table" className="space-y-1">
          <p className="text-sm font-semibold text-ink-700">Already discarded</p>
          <ul className="flex flex-wrap gap-0.5">
            {item.discards.map((k, i) => (
              <li key={i}>
                <Tile tile={k} size="xs" />
              </li>
            ))}
          </ul>
        </section>
      )}
      {item.opponentSets && item.opponentSets.length > 0 && (
        <section aria-label="Other players’ exposed sets" className="space-y-1">
          <p className="text-sm font-semibold text-ink-700">Other players’ exposed sets</p>
          <div className="flex flex-wrap gap-2">
            {item.opponentSets.map((m, i) => (
              <MeldView key={i} tiles={m} />
            ))}
          </div>
        </section>
      )}
      <div className="space-y-2 rounded-lg bg-jade-50 p-3">
        <p className="font-semibold">Your hand</p>
        <TileRack
          items={items}
          label="Your hand: select the tile to discard"
          selected={selected ? [selected] : []}
          {...(locked ? {} : { onSelect: select })}
        />
        {item.exposed && item.exposed.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink-700">Your exposed sets</span>
            {item.exposed.map((m, i) => (
              <MeldView key={i} tiles={m} />
            ))}
          </div>
        )}
      </div>
      {!locked && (
        <button
          type="button"
          onClick={discard}
          disabled={!chosenKind || result !== null}
          className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {chosenKind
            ? `Discard the ${describeTile(chosenKind).nameEn}`
            : 'Select a tile to discard'}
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
          Select another tile and try again.
          {tried.length > 1 && ' Use the hint if you are stuck.'}
        </p>
      )}
    </div>
  );
}
