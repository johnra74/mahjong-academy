/**
 * Which tile to discard, and why, for one specific hand (US6, contracts/game-engine.md). Drives
 * the Module 7 exercises and the practice table's discard hints, so both give the same advice.
 *
 * Tiles are ranked by three things, most important first:
 *   1. how far from ready the hand is after the discard (shanten);
 *   2. how many live tiles would then improve it (more is better; for a ready hand, its waits);
 *   3. unless the hand is then ready, the tile's usefulness band (dead < isolated honor <
 *      isolated 1/9 < isolated 2–8 < partial < complete, research R7), from the role it plays in
 *      the hand's best split into sets and partial sets.
 * Lower `usefulness` means a better discard; the first result is the recommendation.
 */
import { describeTile, getKind, kindAtIndex, kindIndex, kindOf, toCounts } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { shanten } from '@/engine/ai/shanten';
import type { UsefulnessReason } from '@/engine/ai/usefulness';
import type { HandInput } from '@/engine/rules/types';
import { renderExplanation } from './templates/en';
import type { Explanation } from './explanation';

type AnyTile = TileId | TileKindId;

/** What the player can see besides their own hand. */
export interface VisibleContext {
  /** Discards still on the table (or any other loose visible tiles). */
  discards?: readonly AnyTile[];
  /** Other players' exposed sets. */
  exposed?: readonly (readonly AnyTile[])[];
}

export interface RankedDiscard {
  tile: AnyTile;
  /** Lower is a better discard. Equal values are equally good. */
  usefulness: number;
  reason: UsefulnessReason;
  /** Shanten after discarding this tile (0 = ready). */
  shantenAfter: number;
  /** Live tiles that would improve the hand after this discard (for a ready hand: its waits). */
  accepts: number;
  /** For a ready hand after this discard: the kinds it waits for. */
  waits: TileKindId[];
  /** Why this tile is (or is not) worth keeping in this hand; for a ready hand, its waits. */
  why: Explanation;
  /** What the tile itself can still become (its usefulness band), naming it. */
  about: Explanation;
}

const name = (t: AnyTile) => describeTile(t).nameEn;

function list(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1] ?? ''}`;
}

/** The Chows a suit tile of this rank could ever belong to, as "3-4-5". */
function runsFor(rank: number): string[] {
  const out: string[] = [];
  for (let lo = rank - 2; lo <= rank; lo++)
    if (lo >= 1 && lo + 2 <= 9) out.push(`${lo}-${lo + 1}-${lo + 2}`);
  return out;
}

/** Lexicographic comparison of equal-length number lists. */
function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) return (a[j] ?? 0) - (b[j] ?? 0);
  return 0;
}

/** The part a kind plays in the hand's best split into sets, partial sets and leftovers. */
type Role = { as: 'set' } | { as: 'pair' } | { as: 'partial'; partner: number } | { as: 'left' };
const ROLE_ORDER = { left: 0, partial: 1, pair: 1, set: 2 } as const;

/**
 * Splits the hand the way that leaves it closest to ready (most sets, then most partial sets) and
 * gives each kind the weakest role any of its copies plays, since a discard gives up the copy that
 * matters least. Tiles are only "partial" when their partner is not already in a set.
 */
function rolesOf(counts: number[], meldCount: number): Map<number, Role> {
  const needed = 4 - meldCount;
  type Group = { idx: number[]; role: Role['as'] };
  let best: { key: number[]; groups: Group[] } | undefined;
  const groups: Group[] = [];
  const n = counts.length;
  const suit = (i: number) => i < 27;
  const search = (i: number, sets: number, partials: number, pair: number): void => {
    while (i < n && (counts[i] ?? 0) === 0) i++;
    if (i >= n) {
      const s = Math.min(sets, needed);
      const value = 2 * (needed - s) - Math.min(partials, needed - s) - pair;
      const key = [-value, sets, partials];
      if (!best || compareKeys(key, best.key) > 0)
        best = { key, groups: groups.map((g) => ({ ...g, idx: [...g.idx] })) };
      return;
    }
    const c = (j: number) => counts[j] ?? 0;
    const take = (idx: number[], role: Group['role'], next: () => void) => {
      for (const j of idx) counts[j] = c(j) - 1;
      groups.push({ idx, role });
      next();
      groups.pop();
      for (const j of idx) counts[j] = c(j) + 1;
    };
    const run = (o: number) => suit(i) && (i % 9) + o < 9 && c(i + o) > 0;
    if (c(i) >= 3) take([i, i, i], 'set', () => search(i, sets + 1, partials, pair));
    if (run(1) && run(2)) take([i, i + 1, i + 2], 'set', () => search(i, sets + 1, partials, pair));
    if (c(i) >= 2) {
      if (!pair) take([i, i], 'pair', () => search(i, sets, partials, 1));
      take([i, i], 'pair', () => search(i, sets, partials + 1, pair));
    }
    if (run(1)) take([i, i + 1], 'partial', () => search(i, sets, partials + 1, pair));
    if (run(2)) take([i, i + 2], 'partial', () => search(i, sets, partials + 1, pair));
    take([i], 'left', () => search(i, sets, partials, pair));
  };
  search(0, 0, 0, 0);

  const roles = new Map<number, Role>();
  for (const g of best?.groups ?? []) {
    for (const j of g.idx) {
      const other = g.idx.find((x) => x !== j);
      const role: Role =
        g.role === 'partial' ? { as: 'partial', partner: other ?? j } : { as: g.role };
      const had = roles.get(j);
      if (!had || ROLE_ORDER[role.as] < ROLE_ORDER[had.as]) roles.set(j, role);
    }
  }
  return roles;
}

/** The usefulness band of a kind from its role (research R7's bands, lowest first). */
function bandOf(i: number, role: Role | undefined, seen: readonly number[]): UsefulnessReason {
  if (role?.as === 'set') return 'complete';
  if (role?.as === 'pair' || role?.as === 'partial') return 'partial';
  if ((seen[i] ?? 0) >= 4) return 'dead';
  const k = getKind(kindAtIndex(i));
  if (k.category !== 'suit') return 'isolatedHonor';
  return k.rank === 1 || k.rank === 9 ? 'isolatedTerminal' : 'isolatedSimple';
}

const BAND_SCORE: Record<UsefulnessReason, number> = {
  dead: 0,
  isolatedHonor: 1,
  isolatedTerminal: 2,
  isolatedSimple: 3,
  partial: 6,
  complete: 10,
};

const left = (live: number) =>
  live === 0 ? 'none are left' : live === 1 ? 'only 1 is left' : `only ${live} are left`;

/** The tile on its own: what it can still become, given what is visible. */
function bandWhy(
  tile: AnyTile,
  reason: UsefulnessReason,
  role: Role | undefined,
  live: number,
): Explanation {
  const kind = kindOf(tile);
  const k = getKind(kind);
  const tiles = [kind];
  switch (reason) {
    case 'dead':
      return {
        templateId: k.category === 'suit' ? 'coach.discard.deadSuit' : 'coach.discard.dead',
        tiles,
      };
    case 'isolatedHonor':
      return { templateId: 'coach.discard.isolatedHonor', tiles, params: { left: left(live) } };
    case 'isolatedTerminal':
    case 'isolatedSimple': {
      const runs = k.category === 'suit' ? runsFor(k.rank) : [];
      return reason === 'isolatedTerminal'
        ? { templateId: 'coach.discard.isolatedTerminal', tiles, params: { run: runs[0] ?? '' } }
        : {
            templateId: 'coach.discard.isolatedSimple',
            tiles,
            params: { count: runs.length === 3 ? 'three' : 'two', runs: runs.join(', ') },
          };
    }
    case 'partial':
      return role?.as === 'partial'
        ? {
            templateId: 'coach.discard.partial',
            tiles,
            params: { partner: name(kindAtIndex(role.partner)) },
          }
        : { templateId: 'coach.discard.pair', tiles };
    case 'complete':
      return { templateId: 'coach.discard.complete', tiles };
  }
}

function readyWhy(tile: AnyTile, waits: TileKindId[], accepts: number): Explanation {
  return {
    templateId: 'coach.discard.ready',
    tiles: [kindOf(tile)],
    params: { waits: list(waits.map(name)), live: accepts },
  };
}

function acceptsWhy(tile: AnyTile, accepts: number): Explanation {
  return { templateId: 'coach.discard.accepts', tiles: [kindOf(tile)], params: { accepts } };
}

export function rankDiscards(hand: HandInput, visible: VisibleContext = {}): RankedDiscard[] {
  const concealed = hand.concealed.filter((t) => getKind(kindOf(t)).category !== 'bonus');
  const seenElsewhere = [
    ...(visible.discards ?? []),
    ...(visible.exposed ?? []).flat(),
    ...(hand.visible ?? []),
    ...hand.melds.flatMap((m) => m.tiles),
  ];
  const seen = toCounts([...concealed, ...seenElsewhere]);
  const melds = hand.melds.length;
  const roles = rolesOf(toCounts(concealed), melds);

  type Facts = Pick<RankedDiscard, 'reason' | 'shantenAfter' | 'accepts' | 'waits'> & {
    band: number;
  };
  const byKind = new Map<TileKindId, Facts>();
  for (const [n, tile] of concealed.entries()) {
    const kind = kindOf(tile);
    if (byKind.has(kind)) continue;
    const rest = concealed.filter((_, j) => j !== n);
    const after = shanten(rest, melds);
    // Draws that could possibly help: the same kind or a suit neighbour within two of a held tile.
    const restCounts = toCounts(rest);
    const candidates = new Set<number>();
    restCounts.forEach((c, i) => {
      if (!c) return;
      const k = getKind(kindAtIndex(i));
      candidates.add(i);
      if (k.category === 'suit')
        for (const d of [-2, -1, 1, 2])
          if (k.rank + d >= 1 && k.rank + d <= 9) candidates.add(i + d);
    });
    let accepts = 0;
    const waits: TileKindId[] = [];
    for (const i of [...candidates].sort((a, b) => a - b)) {
      // `seen` counts the whole hand, so the discarded copy (now on the table) is not live.
      const remaining = 4 - (seen[i] ?? 0);
      if (remaining <= 0) continue;
      const draw = kindAtIndex(i);
      if (shanten([...rest, draw], melds) < after) {
        accepts += remaining;
        if (after === 0) waits.push(draw);
      }
    }
    const i = kindIndex(kind);
    const reason = bandOf(i, roles.get(i), seen);
    // Within a band, live copies break ties: a tile others still might discard is worth more.
    const live = 4 - Math.min(4, seen[i] ?? 0);
    byKind.set(kind, {
      reason,
      shantenAfter: after,
      accepts,
      waits,
      band: BAND_SCORE[reason] + live / 10,
    });
  }

  return concealed
    .map((tile) => {
      const kind = kindOf(tile);
      const r = byKind.get(kind) as Facts;
      // Once the hand is ready only the waits matter, so discards with the same waits tie.
      const usefulness =
        r.shantenAfter * 10_000 +
        (200 - Math.min(r.accepts, 199)) * 20 +
        (r.shantenAfter === 0 ? 0 : r.band);
      const live = Math.max(0, 4 - (seen[kindIndex(kind)] ?? 0));
      const about = bandWhy(tile, r.reason, roles.get(kindIndex(kind)), live);
      const why = r.shantenAfter === 0 ? readyWhy(tile, r.waits, r.accepts) : about;
      return {
        tile,
        usefulness,
        reason: r.reason,
        shantenAfter: r.shantenAfter,
        accepts: r.accepts,
        waits: r.waits,
        why,
        about,
      };
    })
    .sort(
      (a, b) =>
        a.usefulness - b.usefulness || kindIndex(kindOf(a.tile)) - kindIndex(kindOf(b.tile)),
    );
}

/** Tiles tied with the recommendation (any of them is an equally good discard). */
export function bestDiscards(ranked: readonly RankedDiscard[]): RankedDiscard[] {
  const top = ranked[0];
  return top ? ranked.filter((r) => r.usefulness === top.usefulness) : [];
}

/**
 * The clause for one tile when two are compared: about waits if both leave the hand ready, about
 * how many tiles help if that is the only difference, and otherwise about the tile itself.
 */
function clauseFor(r: RankedDiscard, other: RankedDiscard): Explanation {
  if (r.shantenAfter === 0 && other.shantenAfter === 0) return r.why;
  // A discard that makes the hand ready is the clearest reason of all.
  if (r.shantenAfter === 0 && other.shantenAfter > 0) return r.why;
  if (
    r.shantenAfter === other.shantenAfter &&
    r.reason === other.reason &&
    r.accepts !== other.accepts
  )
    return acceptsWhy(r.tile, r.accepts);
  return r.about;
}

/**
 * Why `better` is a better discard than `keep`, naming both tiles, for example "an isolated Nine
 * of Bamboo can only join a Chow as 7-8-9, while your Five of Dots fits three different Chows
 * (3-4-5, 4-5-6, 5-6-7)". `template` frames it: a full sentence, or the bare comparison.
 */
export function compareDiscards(
  better: RankedDiscard,
  keep: RankedDiscard,
  template: 'coach.discard.compare' | 'coach.discard.versus' = 'coach.discard.compare',
): Explanation {
  return {
    templateId: template,
    tiles: [kindOf(better.tile)],
    params: {
      worse: renderExplanation(clauseFor(better, keep)),
      keep: renderExplanation(clauseFor(keep, better)),
    },
  };
}

/** The next tile worth considering after the recommendation, if it is strictly more useful. */
export function runnerUp(ranked: readonly RankedDiscard[]): RankedDiscard | undefined {
  const best = ranked[0];
  const next = ranked.find((r) => best && kindOf(r.tile) !== kindOf(best.tile));
  return best && next && next.usefulness > best.usefulness ? next : undefined;
}

/** The recommendation with a reason that compares it with the next tile worth considering. */
export function explainBest(ranked: readonly RankedDiscard[]): Explanation | undefined {
  const best = ranked[0];
  if (!best) return undefined;
  const next = runnerUp(ranked);
  return next
    ? compareDiscards(best, next)
    : {
        templateId: 'coach.discard.only',
        tiles: [kindOf(best.tile)],
        params: { why: renderExplanation(best.why) },
      };
}
