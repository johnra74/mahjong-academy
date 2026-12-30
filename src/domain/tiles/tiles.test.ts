import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  PLAYABLE_KIND_COUNT,
  createTileSet,
  describeTile,
  kindAtIndex,
  kindIndex,
  kindOf,
  sortTiles,
  tileId,
  toCounts,
} from './tiles';
import { TILE_KINDS, kindId } from './kinds';
import type { TileId } from './tiles';

describe('createTileSet', () => {
  const set = createTileSet();

  it('returns 144 unique ids of the form kind#copy', () => {
    expect(set).toHaveLength(144);
    expect(new Set(set).size).toBe(144);
    for (const id of set) expect(id).toMatch(/^[a-z]+-[a-z0-9]+#[0-3]$/);
  });

  it('uses copies 0–3 for suit and honor tiles and copy 0 for bonus tiles', () => {
    expect(set.filter((t) => t.startsWith('dot-5#'))).toEqual([
      'dot-5#0',
      'dot-5#1',
      'dot-5#2',
      'dot-5#3',
    ]);
    expect(set.filter((t) => t.startsWith('flower-plum#'))).toEqual(['flower-plum#0']);
  });

  it('is already in standard sort order', () => {
    expect(sortTiles(set)).toEqual(set);
  });
});

describe('kindOf / tileId', () => {
  it('splits and joins tile ids', () => {
    expect(kindOf('bam-7#3' as TileId)).toBe('bam-7');
    expect(tileId(kindId('bam-7'), 3)).toBe('bam-7#3');
  });

  it('rejects invalid tile ids', () => {
    expect(() => kindOf('bam-10#0' as TileId)).toThrow();
    expect(() => tileId(kindId('flower-plum'), 1)).toThrow(/copy/);
  });
});

describe('sortTiles (FR-011)', () => {
  it('orders Characters, Bamboo, Dots by rank, then Winds E S W N, then Dragons, bonus last', () => {
    const mixed = [
      'season-winter#0',
      'dragon-white#0',
      'wind-north#1',
      'dot-1#0',
      'flower-plum#0',
      'char-9#0',
      'wind-east#0',
      'bam-2#0',
      'dragon-red#2',
      'char-1#3',
    ] as TileId[];
    expect(sortTiles(mixed)).toEqual([
      'char-1#3',
      'char-9#0',
      'bam-2#0',
      'dot-1#0',
      'wind-east#0',
      'wind-north#1',
      'dragon-red#2',
      'dragon-white#0',
      'flower-plum#0',
      'season-winter#0',
    ]);
  });

  it('is an idempotent permutation (property)', () => {
    const all = createTileSet();
    fc.assert(
      fc.property(fc.shuffledSubarray([...all]), (tiles) => {
        const sorted = sortTiles(tiles);
        expect(sortTiles(sorted)).toEqual(sorted);
        expect([...sorted].sort()).toEqual([...tiles].sort());
      }),
    );
  });
});

describe('describeTile', () => {
  it('returns names and an aria label for kinds and tiles', () => {
    expect(describeTile(kindId('dot-5'))).toEqual({
      nameEn: 'Five of Dots',
      nameZh: '五筒',
      ariaLabel: 'Five of Dots',
    });
    expect(describeTile('dragon-red#1' as TileId).ariaLabel).toBe('Red Dragon');
  });
});

describe('count vectors', () => {
  it('indexes the 34 playable kinds', () => {
    expect(PLAYABLE_KIND_COUNT).toBe(34);
    expect(kindIndex(kindId('char-1'))).toBe(0);
    expect(kindIndex(kindId('dragon-white'))).toBe(33);
    expect(kindAtIndex(18)).toBe('dot-1');
    expect(() => kindIndex(kindId('flower-plum'))).toThrow(/bonus/);
    expect(() => kindAtIndex(34)).toThrow();
  });

  it('counts tiles by kind', () => {
    const counts = toCounts(['dot-5#0', 'dot-5#1', 'char-1#0', 'dot-5'] as TileId[]);
    expect(counts).toHaveLength(34);
    expect(counts[kindIndex(kindId('dot-5'))]).toBe(3);
    expect(counts[0]).toBe(1);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(4);
  });

  it('agrees with TILE_KINDS order', () => {
    TILE_KINDS.slice(0, 34).forEach((k, i) => expect(kindAtIndex(i)).toBe(k.id));
  });
});

describe('edge cases', () => {
  it('sorts bare kind ids before numbered copies of the same kind', () => {
    expect(sortTiles([tileId(kindId('dot-1'), 2), kindId('dot-1')])).toEqual([
      kindId('dot-1'),
      tileId(kindId('dot-1'), 2),
    ]);
  });

  it('counts bonus tiles as nothing', () => {
    expect(
      toCounts([kindId('flower-plum'), kindId('dot-1'), kindId('dot-1')]).reduce(
        (a, b) => a + b,
        0,
      ),
    ).toBe(2);
  });

  it('rejects unknown kind ids', () => {
    expect(() => kindId('dot-10')).toThrow(/Unknown tile kind/);
  });
});
