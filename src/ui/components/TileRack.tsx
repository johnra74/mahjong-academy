import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { describeTile } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { Tile } from './Tile';
import type { TileSize, TileState } from './Tile';
import { TILE_DRAW } from './tileMotion';

export interface RackItem {
  /** Unique within the rack (a TileId, or a kind plus position for lesson trays). */
  key: string;
  tile: TileId | TileKindId;
  state?: TileState;
}

export interface TileRackProps {
  items: RackItem[];
  label: string;
  selected?: readonly string[];
  onSelect?: (key: string) => void;
  /** When given, tiles can be reordered by drag (dnd-kit) or by Alt+← / Alt+→. */
  onReorder?: (from: number, to: number) => void;
  size?: TileSize;
  wrap?: boolean;
}

/**
 * An ordered row of tiles with roving-tabindex navigation (← → Home End); Enter or Space selects
 * (contracts/ui-routes.md).
 */
export function TileRack({
  items,
  label,
  selected = [],
  onSelect,
  onReorder,
  size = 'md',
  wrap = true,
}: TileRackProps) {
  const [focus, setFocus] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const interactive = Boolean(onSelect);
  const current = Math.min(focus, Math.max(items.length - 1, 0));

  const move = (to: number) => {
    const i = Math.max(0, Math.min(items.length - 1, to));
    setFocus(i);
    refs.current[i]?.focus();
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLElement>) => {
    if (onReorder && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const to = e.key === 'ArrowLeft' ? i - 1 : i + 1;
      if (to >= 0 && to < items.length) {
        onReorder(i, to);
        move(to);
      }
      return;
    }
    const keys: Record<string, number> = {
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      Home: 0,
      End: items.length - 1,
    };
    const to = keys[e.key];
    if (to !== undefined) {
      e.preventDefault();
      move(to);
    }
  };

  const tiles = items.map((item, i) => {
    const name = describeTile(item.tile).ariaLabel;
    const props = {
      tile: item.tile,
      size,
      selected: selected.includes(item.key),
      interactive,
      label: `${name}, tile ${i + 1} of ${items.length}`,
      tabIndex: i === current ? 0 : -1,
      onActivate: () => {
        setFocus(i);
        onSelect?.(item.key);
      },
      onKeyDown: onKey(i),
      ...(item.state ? { state: item.state } : {}),
    };
    return onReorder ? (
      <SortableTile
        key={item.key}
        id={item.key}
        refCb={(el) => (refs.current[i] = el)}
        {...props}
      />
    ) : (
      <li key={item.key}>
        <Tile ref={(el) => void (refs.current[i] = el)} {...props} />
      </li>
    );
  });

  const list = (
    <ul aria-label={label} className={`flex gap-1.5 pt-2 ${wrap ? 'flex-wrap' : ''}`}>
      {/* A hand at the table: a tile drawn later drops in; the tiles dealt at the start do not. */}
      {onReorder ? <AnimatePresence initial={false}>{tiles}</AnimatePresence> : tiles}
    </ul>
  );
  if (!onReorder) return list;

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((t) => t.key === e.active.id);
    const to = items.findIndex((t) => t.key === e.over?.id);
    if (from >= 0 && to >= 0) onReorder(from, to);
  };
  return (
    <MotionConfig reducedMotion="user">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((t) => t.key)} strategy={horizontalListSortingStrategy}>
          {list}
        </SortableContext>
      </DndContext>
    </MotionConfig>
  );
}

function SortableTile({
  id,
  refCb,
  ...tileProps
}: { id: string; refCb: (el: HTMLDivElement | null) => void } & Parameters<typeof Tile>[0]) {
  const { setNodeRef, transform, transition, listeners, attributes } = useSortable({ id });
  // dnd-kit's keyboard listeners are dropped: the rack handles keys itself (Alt+arrows reorder).
  const { onKeyDown: _ignored, ...pointer } = (listeners ?? {}) as Record<string, unknown>;
  void _ignored;
  void attributes;
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...pointer}
    >
      <motion.div {...TILE_DRAW}>
        <Tile ref={refCb} {...tileProps} />
      </motion.div>
    </li>
  );
}
