import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

/**
 * A place tiles can be put (select-then-place, research R12). It is a button while a tile is
 * picked up, and a drop target for dragging.
 */
export function DropZone({
  id,
  label,
  active,
  onPlace,
  children,
  count,
}: {
  id: string;
  label: string;
  /** True while a tile is picked up and can be put here. */
  active: boolean;
  onPlace: () => void;
  children?: ReactNode;
  count: number;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`min-h-28 rounded-lg border-2 border-dashed p-2 ${
        isOver
          ? 'border-jade-600 bg-jade-50'
          : active
            ? 'border-jade-500 bg-ivory-50'
            : 'border-ivory-300 bg-ivory-100'
      }`}
    >
      <button
        type="button"
        disabled={!active}
        aria-label={`${active ? `Put it in ${label}` : label}, ${count} ${count === 1 ? 'tile' : 'tiles'}`}
        onClick={onPlace}
        className="mb-1 w-full rounded px-2 py-1 text-left text-sm font-semibold text-jade-800 enabled:hover:bg-jade-50 disabled:cursor-default"
      >
        {active ? `Put it in ${label}` : label}
      </button>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}
