import { useMemo, useState } from 'react';
import { GROUP_LABELS } from '@/domain/tiles';
import type { TileGroupKey, TileKindId } from '@/domain/tiles';
import type { SortIntoGroupsExercise as SG } from '@/learning/content/types';
import { grade } from '@/learning/engine/grade';
import type { GradeResult } from '@/learning/engine/grade';
import { FeedbackBanner } from '@/ui/components/FeedbackBanner';
import { TileTray } from '@/ui/components/TileTray';
import type { TrayItem } from '@/ui/components/TileTray';
import { MarkupText } from '@/ui/features/lesson-viewer/MarkupText';
import type { ExerciseProps } from './types';
import { useLessonRules } from '@/ui/state/contexts';

/** Sort tiles into groups with TileTray; a wrong placement is refused and explained (US1 s.3). */
export function SortIntoGroupsExercise({ item, mode, onAnswer }: ExerciseProps<SG>) {
  const rules = useLessonRules();
  const all = useMemo<TrayItem[]>(
    () => item.tiles.map((t, i) => ({ key: `${t}-${i}`, tile: t })),
    [item.tiles],
  );
  const [placed, setPlaced] = useState<Record<string, TileGroupKey>>({});
  const [result, setResult] = useState<GradeResult | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const loose = all.filter((t) => !placed[t.key]);
  const done = loose.length === 0;

  const onPlace = (key: string, zone: string) => {
    const it = all.find((t) => t.key === key);
    if (!it || done) return false;
    const r = grade(
      item,
      {
        kind: 'sortIntoGroups',
        tile: it.tile as TileKindId,
        group: zone as TileGroupKey,
      },
      rules,
    );
    setResult(r);
    if (!r.correct) {
      setMistakes((m) => m + 1);
      if (mode === 'exercise') onAnswer({ correct: false, feedback: r.feedback });
      return false;
    }
    const next = { ...placed, [key]: zone as TileGroupKey };
    setPlaced(next);
    if (Object.keys(next).length === all.length)
      onAnswer({ correct: mode === 'exercise' || mistakes === 0, feedback: r.feedback });
    return true;
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold">
        <MarkupText text={item.prompt} />
      </p>
      <p className="text-sm text-ink-700">
        Pick a tile up, then choose a group to put it in. You can also drag tiles.
      </p>
      <TileTray
        items={loose}
        zones={item.groups.map((g) => ({
          id: g,
          label: GROUP_LABELS[g],
          items: all
            .filter((t) => placed[t.key] === g)
            .map((t) => ({ ...t, state: 'correct' as const })),
        }))}
        onPlace={onPlace}
      />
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
