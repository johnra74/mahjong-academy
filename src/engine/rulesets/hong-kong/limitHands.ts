/**
 * The Hong Kong limit hands recognised by their tiles (docs/rules/hong-kong.md, "The limit").
 * Each is worth the limit, 10 faan (HK-LIMIT). Four concealed Pungs depends on which set the
 * winning tile completed, and Heavenly and Earthly Hands on when the hand is won, so the scorer
 * recognises those three from the decomposition and the context flags instead (scoring.ts).
 */
import { getKind, kindAtIndex, kindIndex, kindOf } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type { LimitHandDefinition, Meld } from '@/engine/rules/types';

const R = HK_RULES;
const at = (counts: readonly number[], i: number) => counts[i] ?? 0;
const kindsOf = (m: Meld) => m.tiles.map((t) => kindOf(t));

/**
 * The hand as Pungs (or Kongs) and a pair only: the kind of each set and of the pair, or null if
 * it can't be read that way. Every limit hand below is of this shape.
 */
export function pungsAndPair(
  counts: readonly number[],
  melds: readonly Meld[],
): { sets: TileKindId[]; pair: TileKindId } | null {
  if (!melds.every((m) => m.type === 'pung' || m.type === 'kong')) return null;
  const sets = melds.map((m) => kindsOf(m)[0] as TileKindId);
  let pair: TileKindId | undefined;
  for (let i = 0; i < counts.length; i++) {
    const c = at(counts, i);
    if (c === 0) continue;
    if (c === 3) sets.push(kindAtIndex(i));
    else if (c === 2 && pair === undefined) pair = kindAtIndex(i);
    else return null;
  }
  return pair !== undefined && sets.length === 4 ? { sets, pair } : null;
}

const isHonour = (k: TileKindId) => getKind(k).category === 'honor';
const isTerminal = (k: TileKindId) => getKind(k).isTerminal;
const WINDS = ['wind-east', 'wind-south', 'wind-west', 'wind-north'] as TileKindId[];

const total = (counts: readonly number[]) => counts.reduce((a, b) => a + b, 0);
const ORPHANS = [
  'char-1',
  'char-9',
  'bam-1',
  'bam-9',
  'dot-1',
  'dot-9',
  ...WINDS,
  'dragon-red',
  'dragon-green',
  'dragon-white',
].map((k) => kindIndex(k as TileKindId));

/** HK-LIMIT-THIRTEEN-ORPHANS: one of each terminal and honor, plus one more of them. */
export const thirteenOrphans: LimitHandDefinition = {
  id: 'thirteenOrphans',
  name: 'Thirteen Orphans',
  ruleId: R.LIMIT_THIRTEEN_ORPHANS,
  matches: (counts, melds) =>
    melds.length === 0 &&
    total(counts) === 14 &&
    ORPHANS.every((i) => at(counts, i) >= 1) &&
    ORPHANS.reduce((n, i) => n + at(counts, i), 0) === 14,
};

const GATES = [3, 1, 1, 1, 1, 1, 1, 1, 3];

/** HK-LIMIT-NINE-GATES: fully concealed 1112345678999 of one suit plus one more of it. */
export const nineGates: LimitHandDefinition = {
  id: 'nineGates',
  name: 'Nine Gates',
  ruleId: R.LIMIT_NINE_GATES,
  matches: (counts, melds) => {
    if (melds.length !== 0 || total(counts) !== 14) return false;
    return ['char', 'bam', 'dot'].some((suit) => {
      const one = kindIndex(`${suit}-1` as TileKindId);
      const extra = GATES.map((need, r) => at(counts, one + r) - need);
      return extra.every((x) => x >= 0) && extra.reduce((a, b) => a + b, 0) === 1;
    });
  },
};

export const greatWinds: LimitHandDefinition = {
  id: 'greatWinds',
  name: 'Great four Winds',
  ruleId: R.LIMIT_GREAT_WINDS,
  matches: (counts, melds) => {
    const h = pungsAndPair(counts, melds);
    return !!h && WINDS.every((w) => h.sets.includes(w));
  },
};

export const allHonours: LimitHandDefinition = {
  id: 'allHonours',
  name: 'All honors',
  ruleId: R.LIMIT_ALL_HONOURS,
  matches: (counts, melds) => {
    const h = pungsAndPair(counts, melds);
    return !!h && [...h.sets, h.pair].every(isHonour);
  },
};

export const allTerminals: LimitHandDefinition = {
  id: 'allTerminals',
  name: 'All terminals',
  ruleId: R.LIMIT_ALL_TERMINALS,
  matches: (counts, melds) => {
    const h = pungsAndPair(counts, melds);
    return !!h && [...h.sets, h.pair].every(isTerminal);
  },
};

export const allKongs: LimitHandDefinition = {
  id: 'allKongs',
  name: 'All Kongs',
  ruleId: R.LIMIT_ALL_KONGS,
  matches: (counts, melds) =>
    melds.length === 4 && melds.every((m) => m.type === 'kong') && !!pungsAndPair(counts, melds),
};

export const LIMIT_HANDS: readonly LimitHandDefinition[] = [
  thirteenOrphans,
  nineGates,
  greatWinds,
  allHonours,
  allTerminals,
  allKongs,
];
