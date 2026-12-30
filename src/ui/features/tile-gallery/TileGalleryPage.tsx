import { useCallback, useMemo, useRef, useState } from 'react';
import { createTileSet, getKind, kindOf } from '@/domain/tiles';
import type { TileId, TileKind } from '@/domain/tiles';
import { TileRack } from '@/ui/components/TileRack';
import { TileDetailPanel } from './TileDetailPanel';

const SECTIONS: { title: string; zh?: string; match: (k: TileKind) => boolean; note: string }[] = [
  {
    title: 'Characters',
    zh: '萬子',
    match: (k) => k.category === 'suit' && k.suit === 'characters',
    note: 'Ranks 1 to 9, four copies each.',
  },
  {
    title: 'Bamboo',
    zh: '索子',
    match: (k) => k.category === 'suit' && k.suit === 'bamboo',
    note: 'Ranks 1 to 9, four copies each. The 1 is a bird.',
  },
  {
    title: 'Dots',
    zh: '筒子',
    match: (k) => k.category === 'suit' && k.suit === 'dots',
    note: 'Ranks 1 to 9, four copies each.',
  },
  {
    title: 'Winds',
    match: (k) => k.category === 'honor' && k.honorType === 'wind',
    note: 'Honor tiles: four copies each.',
  },
  {
    title: 'Dragons',
    match: (k) => k.category === 'honor' && k.honorType === 'dragon',
    note: 'Honor tiles: four copies each.',
  },
  {
    title: 'Flowers',
    match: (k) => k.category === 'bonus' && k.bonusType === 'flower',
    note: 'Bonus tiles: one of each.',
  },
  {
    title: 'Seasons',
    match: (k) => k.category === 'bonus' && k.bonusType === 'season',
    note: 'Bonus tiles: one of each.',
  },
];

/** /tiles — all 144 tiles, grouped, with a detail panel (US1 scenarios 2 and 4). */
export function TileGalleryPage() {
  const tiles = useMemo(() => createTileSet(), []);
  const [selected, setSelected] = useState<TileId | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const groups = SECTIONS.map((s) => ({
    ...s,
    tiles: tiles.filter((t) => s.match(getKind(kindOf(t)))),
  }));

  const close = useCallback(() => {
    setSelected(null);
    opener.current?.focus();
  }, []);

  const panel = selected && <TileDetailPanel tile={selected} onClose={close} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">All 144 tiles</h1>
      <p className="mt-2 text-ink-700">
        Select any tile to learn its name, its category and what it is for.
      </p>
      <p className="mt-3 rounded-md bg-ivory-100 px-4 py-2 text-sm">
        {groups.map((g) => `${g.title} ${g.tiles.length}`).join(' · ')} ·{' '}
        <strong>Total {tiles.length}</strong>
      </p>
      <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.title} aria-labelledby={`g-${g.title}`}>
              <h2 id={`g-${g.title}`} className="font-display text-xl text-jade-800">
                {g.title}{' '}
                {g.zh && (
                  <span lang="zh-Hant" className="font-glyph text-ink-700">
                    {g.zh}
                  </span>
                )}
                <span className="ml-2 font-sans text-sm font-normal text-ink-700">
                  ({g.tiles.length} tiles)
                </span>
              </h2>
              <p className="text-sm text-ink-700">{g.note}</p>
              <TileRack
                label={`${g.title} tiles`}
                items={g.tiles.map((t) => ({ key: t, tile: t }))}
                selected={selected ? [selected] : []}
                size="sm"
                onSelect={(key) => {
                  opener.current = document.activeElement as HTMLElement | null;
                  setSelected(key as TileId);
                }}
              />
            </section>
          ))}
        </div>
        <div
          className={
            panel
              ? 'fixed inset-x-0 bottom-0 z-30 max-h-[75vh] overflow-y-auto p-2 lg:static lg:max-h-none lg:p-0'
              : 'hidden lg:block'
          }
        >
          <div className="lg:sticky lg:top-4">
            {panel ?? <p className="text-ink-700">No tile selected yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
