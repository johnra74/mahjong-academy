/**
 * Hand analysis (contract R-3, R-4; research R5): every way a hand splits into four sets and a
 * pair, and the waits of a hand one tile short.
 */
import { PLAYABLE_KIND_COUNT, getKind, kindAtIndex, kindOf, toCounts } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import type { DecomposedSet, Decomposition, HandAnalysis, HandInput, Meld, RuleSet } from './types';

type FoundSet = { type: 'pung' | 'chow'; start: number };

/** Count vectors always have PLAYABLE_KIND_COUNT entries, and callers stay within them. */
const at = (c: readonly number[], i: number): number => c[i] as number;
const add = (c: number[], i: number, d: number): void => {
  c[i] = at(c, i) + d;
};

/** Index of a suit kind's rank within its suit (0–8), or -1 for honors. */
function suitPosition(index: number): number {
  const k = getKind(kindAtIndex(index));
  return k.category === 'suit' ? k.rank - 1 : -1;
}

/** Every way to split `counts` entirely into Pungs and Chows (lowest kind first: no duplicates). */
function splitSets(counts: number[], needed: number): FoundSet[][] {
  const first = counts.findIndex((c) => c > 0);
  if (first === -1) return needed === 0 ? [[]] : [];
  if (needed === 0) return [];
  const out: FoundSet[][] = [];
  if (at(counts, first) >= 3) {
    add(counts, first, -3);
    for (const rest of splitSets(counts, needed - 1))
      out.push([{ type: 'pung', start: first }, ...rest]);
    add(counts, first, 3);
  }
  const pos = suitPosition(first);
  if (pos >= 0 && pos <= 6 && at(counts, first + 1) > 0 && at(counts, first + 2) > 0) {
    for (const i of [first, first + 1, first + 2]) add(counts, i, -1);
    for (const rest of splitSets(counts, needed - 1))
      out.push([{ type: 'chow', start: first }, ...rest]);
    for (const i of [first, first + 1, first + 2]) add(counts, i, 1);
  }
  return out;
}

const kindsOfSet = (s: FoundSet): TileKindId[] =>
  s.type === 'pung'
    ? [kindAtIndex(s.start), kindAtIndex(s.start), kindAtIndex(s.start)]
    : [kindAtIndex(s.start), kindAtIndex(s.start + 1), kindAtIndex(s.start + 2)];

function fixedSet(m: Meld): DecomposedSet {
  return {
    type: m.type,
    kinds: m.tiles.map((t) => kindOf(t)),
    fixed: true,
    concealed: m.concealed,
  };
}

function decompose(counts: number[], melds: readonly Meld[]): Decomposition[] {
  const needed = 4 - melds.length;
  const fixed = melds.map(fixedSet);
  const out: Decomposition[] = [];
  for (let p = 0; p < PLAYABLE_KIND_COUNT; p++) {
    if (at(counts, p) < 2) continue;
    add(counts, p, -2);
    for (const sets of splitSets(counts, needed)) {
      out.push({
        kind: 'standard',
        pair: {
          type: 'pair',
          kinds: [kindAtIndex(p), kindAtIndex(p)],
          fixed: false,
          concealed: true,
        },
        sets: [
          ...fixed,
          ...sets.map((s) => ({
            type: s.type,
            kinds: kindsOfSet(s),
            fixed: false,
            concealed: true,
          })),
        ],
      });
    }
    add(counts, p, 2);
  }
  return out;
}

function completeness(
  counts: number[],
  melds: readonly Meld[],
  rules: Pick<RuleSet, 'limitHands'>,
): Decomposition[] {
  const total = counts.reduce((a, b) => a + b, 0);
  const found: Decomposition[] = [];
  for (const lh of rules.limitHands) {
    if (lh.matches(counts, melds))
      found.push({ kind: 'limitHand', limitHandId: lh.id, name: lh.name });
  }
  if (melds.length <= 4 && total === 3 * (4 - melds.length) + 2)
    found.push(...decompose([...counts], melds));
  return found;
}

export function analyzeHand(hand: HandInput, rules: Pick<RuleSet, 'limitHands'>): HandAnalysis {
  const counts = toCounts(hand.concealed);
  const total = counts.reduce((a, b) => a + b, 0);
  const target = 3 * (4 - hand.melds.length) + 2;

  if (total === target - 1) {
    const seen = toCounts([
      ...hand.concealed,
      ...hand.melds.flatMap((m) => m.tiles),
      ...(hand.visible ?? []),
    ]);
    const kinds: TileKindId[] = [];
    for (let i = 0; i < PLAYABLE_KIND_COUNT; i++) {
      if (at(seen, i) >= 4) continue;
      add(counts, i, 1);
      if (completeness(counts, hand.melds, rules).length > 0) kinds.push(kindAtIndex(i));
      add(counts, i, -1);
    }
    return kinds.length > 0
      ? {
          complete: false,
          decompositions: [],
          waits: { kinds, type: kinds.length === 1 ? 'single' : 'multiple' },
        }
      : { complete: false, decompositions: [] };
  }

  const decompositions = completeness(counts, hand.melds, rules);
  return { complete: decompositions.length > 0, decompositions };
}
