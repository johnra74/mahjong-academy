/**
 * The limit hands recognised by their tiles (Rules Reference "Limit hands"). Heavenly Hand and
 * Earthly Hand depend on when the hand is won, not on its tiles, so the scorer recognises them
 * from ScoringContext flags instead (scoring.ts).
 */
import { getKind, kindAtIndex, kindIndex, kindOf } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import type { LimitHandDefinition, Meld } from '@/engine/rules/types';

const idx = (k: string) => kindIndex(k as TileKindId);
const at = (counts: readonly number[], i: number) => counts[i] ?? 0;
const total = (counts: readonly number[]) => counts.reduce((a, b) => a + b, 0);
const isHonour = (i: number) => getKind(kindAtIndex(i)).category === 'honor';
const kindsOf = (m: Meld) => m.tiles.map((t) => kindIndex(kindOf(t)));

const ORPHANS = [
  'char-1',
  'char-9',
  'bam-1',
  'bam-9',
  'dot-1',
  'dot-9',
  'wind-east',
  'wind-south',
  'wind-west',
  'wind-north',
  'dragon-red',
  'dragon-green',
  'dragon-white',
].map(idx);

export const thirteenOrphans: LimitHandDefinition = {
  id: 'thirteenOrphans',
  name: 'Thirteen Orphans',
  ruleId: RULE_IDS.LIMIT_THIRTEEN_ORPHANS,
  matches: (counts, melds) =>
    melds.length === 0 &&
    total(counts) === 14 &&
    ORPHANS.every((i) => at(counts, i) >= 1) &&
    ORPHANS.reduce((n, i) => n + at(counts, i), 0) === 14,
};

export const fourKongs: LimitHandDefinition = {
  id: 'fourKongs',
  name: 'Four Kongs',
  ruleId: RULE_IDS.LIMIT_FOUR_KONGS,
  matches: (counts, melds) =>
    melds.length === 4 &&
    melds.every((m) => m.type === 'kong') &&
    counts.some((c) => c === 2) &&
    total(counts) === 2,
};

export const allHonours: LimitHandDefinition = {
  id: 'allHonours',
  name: 'All Honours',
  ruleId: RULE_IDS.LIMIT_ALL_HONOURS,
  matches: (counts, melds) => {
    if (!melds.every((m) => m.type !== 'chow' && kindsOf(m).every(isHonour))) return false;
    let pairs = 0;
    let sets = melds.length;
    for (let i = 0; i < counts.length; i++) {
      const c = at(counts, i);
      if (c === 0) continue;
      if (!isHonour(i)) return false;
      if (c === 2) pairs++;
      else if (c === 3) sets++;
      else return false;
    }
    return pairs === 1 && sets === 4;
  },
};

const GATES = [3, 1, 1, 1, 1, 1, 1, 1, 3];

export const nineGates: LimitHandDefinition = {
  id: 'nineGates',
  name: 'Nine Gates',
  ruleId: RULE_IDS.LIMIT_NINE_GATES,
  matches: (counts, melds) => {
    if (melds.length !== 0 || total(counts) !== 14) return false;
    return ['char', 'bam', 'dot'].some((suit) => {
      const one = idx(`${suit}-1`);
      const extra = GATES.map((need, r) => at(counts, one + r) - need);
      return extra.every((x) => x >= 0) && extra.reduce((a, b) => a + b, 0) === 1;
    });
  },
};

export const LIMIT_HANDS: readonly LimitHandDefinition[] = [
  thirteenOrphans,
  fourKongs,
  allHonours,
  nineGates,
];
