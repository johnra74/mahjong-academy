import { getKind } from './kinds';
import type { TileKind, TileKindId } from './kinds';
import { kindOf } from './tiles';
import type { TileId } from './tiles';

/**
 * Ways a learner can group tiles in exercises (Tile Engine "grouping and sorting").
 * - category: 'suit' | 'honor' | 'bonus'
 * - family: the suit, or 'wind' | 'dragon' | 'flower' | 'season'
 * - numbered vs honor: 'numbered' | 'honor' (bonus tiles belong to neither)
 */
export type TileGroupKey =
  | 'suit'
  | 'honor'
  | 'bonus'
  | 'characters'
  | 'bamboo'
  | 'dots'
  | 'wind'
  | 'dragon'
  | 'flower'
  | 'season'
  | 'numbered';

export const GROUP_LABELS: Record<TileGroupKey, string> = {
  suit: 'Suit tiles',
  honor: 'Honor tiles',
  bonus: 'Bonus tiles',
  characters: 'Characters',
  bamboo: 'Bamboo',
  dots: 'Dots',
  wind: 'Winds',
  dragon: 'Dragons',
  flower: 'Flowers',
  season: 'Seasons',
  numbered: 'Numbered tiles',
};

export function familyOf(kind: TileKind): TileGroupKey {
  if (kind.category === 'suit') return kind.suit;
  if (kind.category === 'honor') return kind.honorType;
  return kind.bonusType;
}

/** Every group key a tile belongs to. */
export function groupsOf(tile: TileId | TileKindId): TileGroupKey[] {
  const k = getKind(kindOf(tile));
  const keys: TileGroupKey[] = [k.category, familyOf(k)];
  if (k.category === 'suit') keys.push('numbered');
  return keys;
}

export function belongsTo(tile: TileId | TileKindId, group: TileGroupKey): boolean {
  return groupsOf(tile).includes(group);
}

/** A short label such as "Suit tile (Dots)" or "Honor tile (Dragon)". */
export function categoryLabel(tile: TileId | TileKindId): string {
  const k = getKind(kindOf(tile));
  if (k.category === 'suit') return `Suit tile (${GROUP_LABELS[k.suit]})`;
  if (k.category === 'honor') return `Honor tile (${k.honorType === 'wind' ? 'Wind' : 'Dragon'})`;
  return `Bonus tile (${k.bonusType === 'flower' ? 'Flower' : 'Season'})`;
}
