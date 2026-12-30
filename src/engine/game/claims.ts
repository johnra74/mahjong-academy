/**
 * Claiming a discard (FR-028; Rules Reference CC-CLAIM-*). Pure functions over tile lists.
 */
import { getKind, kindOf } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { Meld, RuleSet } from '@/engine/rules/types';
import { nextSeat, seatsFrom } from './seats';
import type { ClaimDecision, ClaimType } from './types';

const same = (tiles: readonly TileId[], t: TileId) => tiles.filter((x) => kindOf(x) === kindOf(t));

/** Every pair of tiles in `hand` that makes a Chow with `discard` (one copy per shape). */
export function chowOptions(hand: readonly TileId[], discard: TileId): TileId[][] {
  const k = getKind(kindOf(discard));
  if (k.category !== 'suit') return [];
  const find = (rank: number) =>
    hand.find((t) => {
      const x = getKind(kindOf(t));
      return x.category === 'suit' && x.suit === k.suit && x.rank === rank;
    });
  const out: TileId[][] = [];
  for (const [a, b] of [
    [k.rank - 2, k.rank - 1],
    [k.rank - 1, k.rank + 1],
    [k.rank + 1, k.rank + 2],
  ] as const) {
    if (a < 1 || b > 9) continue;
    const ta = find(a);
    const tb = find(b);
    if (ta && tb) out.push([ta, tb]);
  }
  return out;
}

export const canPung = (hand: readonly TileId[], discard: TileId): boolean =>
  same(hand, discard).length >= 2;

export const canKong = (hand: readonly TileId[], discard: TileId): boolean =>
  same(hand, discard).length >= 3;

/**
 * Whether the discard completes the hand. Completeness only: whether the win is *legal* (for
 * example, worth a rule set's minimum) is decided by `explainIllegal` through `evaluateWin`.
 */
export function canWinOnDiscard(
  hand: readonly TileId[],
  melds: readonly Meld[],
  discard: TileId,
  rules: RuleSet,
): boolean {
  return analyzeHand({ concealed: [...hand, discard], melds }, rules).complete;
}

/** The tiles a claim takes from the hand: two for a Pung, three for a Kong. */
export function claimTiles(
  hand: readonly TileId[],
  discard: TileId,
  claim: 'pung' | 'kong',
): TileId[] {
  return same(hand, discard).slice(0, claim === 'pung' ? 2 : 3);
}

export type ClaimResolution =
  | { kind: 'claim'; seat: Seat; decision: Exclude<ClaimDecision, { claim: 'pass' }> }
  | { kind: 'nextDraw'; seat: Seat };

/**
 * Settles every decision about one discard (CC-CLAIM-PRIORITY): a win beats a Pung or Kong, which
 * beats a Chow. Two winning claims go to the next player in turn order after the discarder
 * (CC-CLAIM-MULTIPLE-WIN). If everybody passes, the next seat draws.
 */
export function resolveClaims(
  pending: Partial<Record<Seat, ClaimDecision>>,
  discarder: Seat,
  rules: RuleSet,
): ClaimResolution {
  // Pung and Kong share a tier: only one player can hold the matching tiles for either. Seats are
  // visited in turn order, so among equal claims the first found wins (multipleWinResolution).
  const tier = (c: ClaimType) => rules.claimPriority.indexOf(c === 'kong' ? 'pung' : c);
  let best: ClaimResolution | undefined;
  for (const seat of seatsFrom(discarder).slice(1)) {
    const d = pending[seat];
    if (!d || d.claim === 'pass') continue;
    if (!best || (best.kind === 'claim' && tier(d.claim) < tier(best.decision.claim)))
      best = { kind: 'claim', seat, decision: d };
  }
  return best ?? { kind: 'nextDraw', seat: nextSeat(discarder) };
}
