import { useMemo, useState } from 'react';
import type { TileKindId } from '@/domain/tiles';
import type { MeldType } from '@/engine/rules/types';
import type { BuildMeldExercise as BM } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { MeldView } from '@/ui/components/MeldView';
import { TileTray } from '@/ui/components/TileTray';
import type { TrayItem } from '@/ui/components/TileTray';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

const ZONE = 'build';

/** Pick tiles into the build zone, then "Check set". The result names the set or the rule broken. */
export function BuildMeldExercise({ item, mode, onAnswer }: ExerciseProps<BM>) {
  const rules = useLessonRules();
  const all = useMemo<TrayItem[]>(
    () => item.tray.map((t, i) => ({ key: `${t}-${i}`, tile: t })),
    [item.tray],
  );
  const rounds = item.rounds ?? 1;
  const [zone, setZone] = useState<string[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [built, setBuilt] = useState<{ tiles: TileKindId[]; type: MeldType }[]>([]);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const done = built.length >= rounds || (mode === 'check' && result !== null);
  const loose = all.filter((t) => !zone.includes(t.key) && !used.includes(t.key));
  const zoneItems = zone
    .map((k) => all.find((t) => t.key === k))
    .filter((t): t is TrayItem => Boolean(t));

  const check = () => {
    const tiles = zoneItems.map((t) => t.tile as TileKindId);
    const r = grade(item, { kind: 'buildMeld', tiles }, rules);
    setResult(r);
    if (!r.correct) {
      setMistakes((m) => m + 1);
      onAnswer({ correct: false, feedback: r.feedback });
      return;
    }
    const type = (r.revealed as { type: MeldType }).type;
    const next = [...built, { tiles, type }];
    setBuilt(next);
    setUsed([...used, ...zone]);
    setZone([]);
    if (mode === 'check' || next.length >= rounds)
      onAnswer({ correct: mode === 'exercise' || mistakes === 0, feedback: r.feedback });
  };

  const btn = 'rounded-md px-4 py-2 font-semibold disabled:opacity-50';
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      {rounds > 1 && (
        <p className="text-sm text-ink-700">
          Sets built: {built.length} of {rounds}
        </p>
      )}
      <TileTray
        items={done ? [] : loose}
        zones={[{ id: ZONE, label: 'Your set', items: zoneItems }]}
        onPlace={(key) => {
          setZone((z) => [...z, key]);
          setResult(null);
        }}
        label="Tiles to choose from"
      />
      {!done && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={check}
            disabled={zone.length === 0}
            className={`${btn} bg-jade-700 text-white hover:bg-jade-800`}
          >
            Check set
          </button>
          <button
            type="button"
            onClick={() => {
              setZone([]);
              setResult(null);
            }}
            disabled={zone.length === 0}
            className={`${btn} border border-jade-700 text-jade-800`}
          >
            Put the tiles back
          </button>
        </div>
      )}
      {result && (
        <FeedbackBanner
          correct={result.correct}
          feedback={result.feedback}
          successText={done ? item.successText : undefined}
        />
      )}
      {built.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-ink-700">Sets you have built</p>
          <div className="mt-1 flex flex-wrap gap-3">
            {built.map((b, i) => (
              <MeldView key={i} tiles={b.tiles} type={b.type} concealed />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
