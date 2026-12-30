import type { GameAction } from '@/engine/game/types';
import { describeTile, kindOf } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';

type Kong = Extract<GameAction, { type: 'declareKong' | 'addToPung' }>;

const button =
  'rounded-lg border-2 px-3 py-1.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50';
const primary = `${button} border-jade-700 bg-jade-700 text-ivory-50 hover:bg-jade-800`;
const secondary = `${button} border-jade-600 bg-white text-jade-800 hover:bg-jade-50`;

/**
 * The learner's actions (T134). Kong and Win are enabled from legalActions. Discard is enabled
 * whenever a tile is selected, so that trying it at the wrong moment is blocked with a reason.
 */
export function ActionBar(props: {
  selectedName: string | null;
  onDiscard: () => void;
  kongs: Kong[];
  onKong: (a: Kong) => void;
  canWin: boolean;
  onWin: () => void;
  onHint: () => void;
  canUndo: boolean;
  undoNote: boolean;
  onUndo: () => void;
  /** Practice only: deal a new hand. */
  onRestart?: () => void;
  onWhy: () => void;
}) {
  const kongName = (a: Kong) =>
    describeTile(kindOf(a.type === 'declareKong' ? (a.tiles[0] as TileId) : a.tile)).nameEn;
  return (
    <div className="space-y-2">
      <div role="toolbar" aria-label="Your actions" className="flex flex-wrap gap-2">
        <button
          type="button"
          className={primary}
          disabled={!props.selectedName}
          onClick={props.onDiscard}
        >
          {props.selectedName ? `Discard ${props.selectedName}` : 'Discard selected tile'}
        </button>
        {props.kongs.map((a, i) => (
          <button key={i} type="button" className={secondary} onClick={() => props.onKong(a)}>
            Declare Kong of {kongName(a)}
          </button>
        ))}
        <button type="button" className={secondary} disabled={!props.canWin} onClick={props.onWin}>
          Declare win
        </button>
        <button type="button" className={secondary} onClick={props.onHint}>
          <span aria-hidden="true">💡 </span>Hint
        </button>
        {props.canUndo && (
          <button type="button" className={secondary} onClick={props.onUndo}>
            Undo
          </button>
        )}
        <button type="button" className={secondary} onClick={props.onWhy}>
          Why can’t I…?
        </button>
        {props.onRestart && (
          <button type="button" className={secondary} onClick={props.onRestart}>
            Restart
          </button>
        )}
      </div>
      {props.undoNote && (
        <p className="text-xs text-ink-700">
          Undo is gone: you can take back a move only until another player acts.
        </p>
      )}
    </div>
  );
}
