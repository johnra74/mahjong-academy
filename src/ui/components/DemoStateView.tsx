import { motion } from 'motion/react';
import { TILE_MOVE } from './tileMotion';
import type { DemoState, TableDemoState } from '@/learning/content/types';
import { ScoreDemo } from './ScoreDemo';
import { SetupStateView } from './SetupStateView';
import { MeldView } from './MeldView';
import { TableView } from './TableView';
import { Tile } from './Tile';
import type { TileSize } from './Tile';

/** Renders one demonstration state. Table states are drawn by the table renderer passed in. */
export function DemoStateView({
  state,
  size = 'lg',
  renderTable,
}: {
  state: DemoState;
  size?: TileSize;
  renderTable?: (table: TableDemoState) => React.ReactNode;
}) {
  if (state.kind === 'setup')
    return <SetupStateView seed={state.seed} step={state.step} dealer={state.dealer ?? 'east'} />;
  if (state.kind === 'score') return <ScoreDemo {...state} />;
  if (state.kind === 'table') {
    return <>{renderTable ? renderTable(state.table) : <TableView table={state.table} />}</>;
  }
  // Stable ids per tile kind and occurrence let Motion animate tiles between steps.
  const seen = new Map<string, number>();
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      {state.groups.map((g, gi) => (
        <figure
          key={gi}
          className={`max-w-full min-w-0 rounded-lg p-2 ${g.highlight ? 'bg-gold-100 ring-2 ring-gold-500' : ''}`}
        >
          {g.meld ? (
            <MeldView
              tiles={g.tiles}
              concealed={g.meld === 'concealed'}
              size="md"
              showLabel={!g.label}
              {...(g.meld === 'exposed' ? { claimedIndex: 0 } : {})}
            />
          ) : (
            <ul
              className="flex flex-wrap justify-center gap-1"
              aria-label={g.label ?? `Group ${gi + 1}`}
            >
              {g.tiles.map((t) => {
                const n = (seen.get(t) ?? 0) + 1;
                seen.set(t, n);
                return (
                  <motion.li
                    key={`${t}-${n}`}
                    layout
                    layoutId={`demo-${t}-${n}`}
                    transition={TILE_MOVE}
                  >
                    <Tile tile={t} size={size} />
                  </motion.li>
                );
              })}
            </ul>
          )}
          {g.label && (
            <figcaption className="mt-1 text-center text-sm font-semibold text-ink-700">
              {g.label}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
