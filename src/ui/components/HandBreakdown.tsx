import type { Decomposition } from '@/engine/rules/types';
import { MeldView } from './MeldView';

const NAME = { pair: 'Pair', chow: 'Chow', pung: 'Pung', kong: 'Kong' } as const;

/** A complete hand split into labelled sets and its pair. */
export function HandBreakdown({
  decomposition,
  label = 'How this hand splits',
}: {
  decomposition: Decomposition;
  label?: string;
}) {
  if (decomposition.kind === 'limitHand') {
    return <p className="font-semibold">Special hand: {decomposition.name}</p>;
  }
  const parts = [...decomposition.sets, decomposition.pair];
  return (
    <section aria-label={label} className="flex flex-wrap justify-center gap-3">
      {parts.map((s, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <MeldView tiles={s.kinds} type={s.type} concealed={s.concealed} showLabel={false} />
          <span className="text-xs font-semibold text-ink-700">
            {s.type === 'pair' ? 'Pair' : `Set ${i + 1}: ${NAME[s.type]}`}
            {s.fixed && !s.concealed ? ' (exposed)' : ''}
          </span>
        </div>
      ))}
    </section>
  );
}
