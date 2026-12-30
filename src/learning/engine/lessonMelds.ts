import type { TileKindId } from '@/domain/tiles';
import type { Meld } from '@/engine/rules/types';
import { validateMeld } from '@/engine/rules/validateMeld';

/** Exposed groups in lesson data become melds, typed by the engine. */
export function toMelds(groups: readonly TileKindId[][] = []): Meld[] {
  return groups.map((tiles) => {
    const r = validateMeld(tiles);
    if (!r.ok) throw new Error(`Exposed group [${tiles.join(', ')}] is not a valid set`);
    return { type: r.value.type, tiles: [...tiles] as never, concealed: false };
  });
}
