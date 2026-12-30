/**
 * Tile shorthand for authored hands and tests: 'c1 c2 c3 b5 b5 d7 E E Rd'. c/b/d + rank are
 * Characters, Bamboo and Dots; E S W N are the Winds; Rd Gd Wd are the Red, Green and White
 * Dragons.
 */
import { kindId } from './kinds';
import type { TileKindId } from './kinds';

const HONOR: Record<string, string> = {
  E: 'wind-east',
  S: 'wind-south',
  W: 'wind-west',
  N: 'wind-north',
  Rd: 'dragon-red',
  Gd: 'dragon-green',
  Wd: 'dragon-white',
};
const SUIT: Record<string, string> = { c: 'char', b: 'bam', d: 'dot' };

export function parseShorthand(spec: string): TileKindId[] {
  if (!spec.trim()) return [];
  return spec
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const honor = HONOR[tok];
      if (honor) return kindId(honor);
      const suit = SUIT[tok[0] ?? ''];
      if (!suit) throw new Error(`Bad tile shorthand "${tok}"`);
      return kindId(`${suit}-${tok.slice(1)}`);
    });
}
