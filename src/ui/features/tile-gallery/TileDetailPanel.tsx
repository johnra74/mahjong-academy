import { useEffect, useRef } from 'react';
import { categoryLabel, getKind, kindOf } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { Tile } from '@/ui/components/Tile';

const SEAT_EN = ['East', 'South', 'West', 'North'];

export function identityOf(tile: TileId | TileKindId): string {
  const k = getKind(kindOf(tile));
  if (k.category === 'suit')
    return `Rank ${k.rank}${k.isTerminal ? ' (a terminal: the end of the suit)' : ''}`;
  if (k.category === 'honor') return k.nameEn;
  return `Number ${k.seatNumber}, the ${SEAT_EN[k.seatNumber - 1] ?? ''} seat's ${k.bonusType}`;
}

/** Details of one tile (FR-008): opens on click, tap or Enter; Esc or Close returns focus. */
export function TileDetailPanel({
  tile,
  onClose,
}: {
  tile: TileId | TileKindId;
  onClose: () => void;
}) {
  const k = getKind(kindOf(tile));
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="tile-detail-title"
      className="rounded-xl border-2 border-jade-600 bg-white p-5 shadow-lg"
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Tile tile={tile} size="xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <h2 id="tile-detail-title" className="font-display text-2xl text-jade-800">
            {k.nameEn}
          </h2>
          <p lang="zh-Hant" className="font-glyph text-2xl text-ink-900">
            {k.nameZh}
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="font-semibold">Category</dt>
            <dd>{categoryLabel(tile).replace(' tile', '')}</dd>
            <dt className="font-semibold">{k.category === 'suit' ? 'Rank' : 'Identity'}</dt>
            <dd>{identityOf(tile)}</dd>
            <dt className="font-semibold">Copies</dt>
            <dd>{k.category === 'bonus' ? '1 copy' : '4 copies'} in a set</dd>
          </dl>
          <p className="text-ink-900">{k.description}</p>
        </div>
      </div>
      <button
        ref={close}
        type="button"
        onClick={onClose}
        className="mt-4 rounded-md border border-jade-700 px-3 py-1.5 font-semibold text-jade-800"
      >
        Close
      </button>
    </section>
  );
}
