import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { useEffect, useState } from 'react';
import { describeTile } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { DropZone } from './DropZone';
import { Tile } from './Tile';
import type { TileSize, TileState } from './Tile';

export interface TrayItem {
  key: string;
  tile: TileId | TileKindId;
  state?: TileState;
}

export interface TrayZone {
  id: string;
  label: string;
  items: TrayItem[];
}

export interface TileTrayProps {
  /** Tiles not yet placed. */
  items: TrayItem[];
  zones: TrayZone[];
  /** Return false to refuse the placement: the tile goes back to the tray. */
  onPlace: (itemKey: string, zoneId: string) => boolean | void;
  label?: string;
  size?: TileSize;
}

/**
 * Select then place (research R12): Enter or tap picks a tile up, Tab or tap moves to a zone,
 * Enter or tap puts it down, Esc cancels. Dragging is an enhancement. Every move is announced.
 */
export function TileTray({
  items,
  zones,
  onPlace,
  label = 'Tiles to place',
  size = 'md',
}: TileTrayProps) {
  const [held, setHeld] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
  );
  const heldItem = items.find((i) => i.key === held);

  useEffect(() => {
    if (!held) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHeld(null);
        setMessage('Put back. No tile is picked up.');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [held]);

  const nameOf = (key: string) => {
    const it = items.find((i) => i.key === key);
    return it ? describeTile(it.tile).ariaLabel : 'tile';
  };

  const pick = (key: string) => {
    if (held === key) {
      setHeld(null);
      setMessage(`Put back ${nameOf(key)}.`);
      return;
    }
    setHeld(key);
    setMessage(`Picked up ${nameOf(key)}. Choose where to put it, or press Escape to cancel.`);
  };

  const place = (key: string, zone: TrayZone) => {
    const name = nameOf(key);
    const accepted = onPlace(key, zone.id) !== false;
    setHeld(null);
    setMessage(
      accepted
        ? `Put ${name} in ${zone.label}.`
        : `${name} can\u2019t go in ${zone.label}. It is back in the tray.`,
    );
  };

  const onDragEnd = (e: DragEndEvent) => {
    const zone = zones.find((z) => z.id === e.over?.id);
    if (zone) place(String(e.active.id), zone);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="space-y-3">
        <ul
          aria-label={label}
          className="flex min-h-20 flex-wrap gap-1.5 rounded-lg bg-jade-50 p-2 pt-3"
        >
          {items.map((it) => (
            <DraggableTile
              key={it.key}
              item={it}
              size={size}
              held={held === it.key}
              onPick={() => pick(it.key)}
            />
          ))}
          {items.length === 0 && (
            <li className="self-center px-2 text-sm text-ink-700">All tiles placed.</li>
          )}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((z) => (
            <DropZone
              key={z.id}
              id={z.id}
              label={z.label}
              count={z.items.length}
              active={Boolean(heldItem)}
              onPlace={() => held && place(held, z)}
            >
              {z.items.map((it) => (
                <Tile
                  key={it.key}
                  tile={it.tile}
                  size="sm"
                  {...(it.state ? { state: it.state } : {})}
                />
              ))}
            </DropZone>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          {message}
        </p>
      </div>
    </DndContext>
  );
}

function DraggableTile({
  item,
  size,
  held,
  onPick,
}: {
  item: TrayItem;
  size: TileSize;
  held: boolean;
  onPick: () => void;
}) {
  const { setNodeRef, listeners, transform } = useDraggable({ id: item.key });
  const { onKeyDown: _k, ...pointer } = (listeners ?? {}) as Record<string, unknown>;
  void _k;
  return (
    <li
      ref={setNodeRef}
      style={
        transform
          ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 10 }
          : undefined
      }
      {...pointer}
    >
      <Tile
        tile={item.tile}
        size={size}
        interactive
        selected={held}
        onActivate={onPick}
        {...(item.state ? { state: item.state } : {})}
      />
    </li>
  );
}
