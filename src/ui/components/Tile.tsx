import type { KeyboardEvent, MouseEvent, Ref } from 'react';
import { describeTile } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { TileFace } from '@/ui/tiles-art/TileFace';

export type TileSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type TileState = 'correct' | 'incorrect' | 'hint';

const WIDTH: Record<TileSize, string> = {
  xs: 'w-6',
  sm: 'w-9',
  md: 'w-12',
  lg: 'w-[4.5rem]',
  xl: 'w-32',
};

const STATE_STYLE: Record<TileState, { ring: string; icon: string; label: string; badge: string }> =
  {
    correct: {
      ring: 'ring-jade-600',
      icon: '✓',
      label: 'correct',
      badge: 'bg-jade-700 text-white',
    },
    incorrect: {
      ring: 'ring-cinnabar-600',
      icon: '✕',
      label: 'incorrect',
      badge: 'bg-cinnabar-600 text-white',
    },
    hint: { ring: 'ring-gold-500', icon: '?', label: 'hint', badge: 'bg-gold-700 text-white' },
  };

export interface TileProps {
  tile?: TileId | TileKindId;
  size?: TileSize;
  faceDown?: boolean;
  selected?: boolean;
  state?: TileState;
  interactive?: boolean;
  onActivate?: (e: MouseEvent | KeyboardEvent) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  tabIndex?: number;
  /** Overrides the accessible name (for example "Tile 3 of 13: Five of Dots"). */
  label?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * One Mahjong tile (contracts/ui-routes.md). Interactive tiles are buttons with an accessible name
 * from describeTile and aria-pressed when selected. Feedback states always pair a ring with an
 * icon, never color alone (FR-054).
 */
export function Tile({
  tile,
  size = 'md',
  faceDown = false,
  selected = false,
  state,
  interactive = false,
  onActivate,
  onKeyDown,
  tabIndex,
  label,
  className = '',
  ref,
}: TileProps) {
  const name = label ?? (faceDown || !tile ? 'Face-down tile' : describeTile(tile).ariaLabel);
  const st = state ? STATE_STYLE[state] : undefined;
  const fullName = st ? `${name} (${st.label})` : name;
  const classes = [
    'relative inline-block shrink-0 aspect-[3/4] rounded-md select-none',
    WIDTH[size],
    selected ? '-translate-y-2 ring-4 ring-jade-600 shadow-lg' : '',
    st ? `ring-4 ${st.ring}` : '',
    interactive
      ? 'cursor-pointer transition-transform duration-100 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jade-700'
      : '',
    'shadow-[0_2px_0_#cdbf9f]',
    className,
  ].join(' ');

  const content = (
    <>
      <TileFace {...(tile ? { tile } : {})} faceDown={faceDown} />
      {st && (
        <span
          aria-hidden="true"
          className={`absolute -top-2 -right-2 grid size-5 place-items-center rounded-full text-xs font-bold ${st.badge}`}
        >
          {st.icon}
        </span>
      )}
    </>
  );

  if (!interactive) {
    return (
      <div ref={ref} role="img" aria-label={fullName} className={classes}>
        {content}
      </div>
    );
  }
  return (
    <div
      ref={ref}
      role="button"
      tabIndex={tabIndex ?? 0}
      aria-pressed={selected}
      className={classes}
      onClick={(e) => onActivate?.(e)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivate?.(e);
        }
      }}
    >
      <span className="sr-only">{fullName}</span>
      {content}
    </div>
  );
}
