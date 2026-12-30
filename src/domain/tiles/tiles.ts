import { TILE_KINDS, getKind, isTileKindId } from './kinds';
import type { TileKindId } from './kinds';

/** One physical tile: `${kind}#${copy}`, for example "dot-5#2" (copy 0–3; bonus tiles copy 0). */
export type TileId = string & { readonly __brand: 'TileId' };

/** Number of kinds that can be part of a hand (everything except Flowers and Seasons). */
export const PLAYABLE_KIND_COUNT = 34;

export function tileId(kind: TileKindId, copy: number): TileId {
  const k = getKind(kind);
  if (!Number.isInteger(copy) || copy < 0 || copy >= k.copies) {
    throw new Error(`Invalid copy ${copy} for ${kind}`);
  }
  return `${kind}#${copy}` as TileId;
}

/** The kind of a tile id. Also accepts a bare kind id, which some exercises use. */
export function kindOf(tile: TileId | TileKindId): TileKindId {
  const hash = tile.indexOf('#');
  const kind = hash === -1 ? tile : tile.slice(0, hash);
  if (!isTileKindId(kind)) throw new Error(`Invalid tile id: ${tile}`);
  return kind;
}

/** All 144 tiles, in standard sort order. */
export function createTileSet(): readonly TileId[] {
  const tiles: TileId[] = [];
  for (const k of TILE_KINDS) for (let c = 0; c < k.copies; c++) tiles.push(tileId(k.id, c));
  return tiles;
}

function copyOf(tile: string): number {
  const hash = tile.indexOf('#');
  return hash === -1 ? 0 : Number(tile.slice(hash + 1));
}

/**
 * Standard order (FR-011): Characters, Bamboo, Dots (by rank), Winds E S W N, Dragons Red Green
 * White, then bonus tiles (Flowers, then Seasons). Ties keep copy order. Returns a new array.
 */
export function sortTiles<T extends TileId | TileKindId>(tiles: readonly T[]): T[] {
  return [...tiles].sort(
    (a, b) => getKind(kindOf(a)).order - getKind(kindOf(b)).order || copyOf(a) - copyOf(b),
  );
}

export function describeTile(id: TileId | TileKindId): {
  nameEn: string;
  nameZh: string;
  ariaLabel: string;
} {
  const k = getKind(kindOf(id));
  return { nameEn: k.nameEn, nameZh: k.nameZh, ariaLabel: k.nameEn };
}

/** Index 0–33 of a playable kind in count vectors. Throws for bonus tiles. */
export function kindIndex(kind: TileKindId): number {
  const k = getKind(kind);
  if (k.category === 'bonus') throw new Error(`${kind} is a bonus tile and has no count index`);
  return k.order;
}

export function kindAtIndex(index: number): TileKindId {
  const k = TILE_KINDS[index];
  if (!k || index >= PLAYABLE_KIND_COUNT) throw new Error(`No playable kind at index ${index}`);
  return k.id;
}

/** A 34-length vector of how many of each playable kind appear. Bonus tiles are ignored. */
export function toCounts(tiles: readonly (TileId | TileKindId)[]): number[] {
  const counts = new Array<number>(PLAYABLE_KIND_COUNT).fill(0);
  for (const t of tiles) {
    const k = getKind(kindOf(t));
    if (k.category === 'bonus') continue;
    counts[k.order] = (counts[k.order] ?? 0) + 1;
  }
  return counts;
}
