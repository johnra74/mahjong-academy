/**
 * Faan planning for rule sets with a minimum to win (research R8, contract rules-engine-hk): how
 * many faan a hand can still reach, by which patterns, and the computer players' discard and
 * claim choices that keep a route to the minimum. Chinese Classical play never uses this.
 */
import { SEATS, getKind, kindAtIndex, kindIndex, kindOf, tileId, toCounts } from '@/domain/tiles';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import { evaluateHand } from '@/engine/game/evaluateWin';
import { seatWindOf } from '@/engine/game/seats';
import type { GameAction, HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { Meld, RuleSet } from '@/engine/rules/types';
import { visibleTo } from './policy';
import { shanten } from './shanten';
import { tileUsefulness } from './usefulness';

export interface OutlookHand {
  concealed: readonly (TileId | TileKindId)[];
  /** Tiles seen elsewhere: a pair whose other copies are all seen can't become a Pung. */
  visible?: readonly (TileId | TileKindId)[];
  melds: readonly Meld[];
  bonus: readonly (TileId | TileKindId)[];
  roundWind: Seat;
}

export interface FaanRoute {
  patternId: string;
  faan: number;
}

export interface FaanOutlook {
  /** The most faan the hand can still plausibly reach, capped at the limit. */
  bestReachable: number;
  /** The patterns on the best plan. */
  routes: FaanRoute[];
}

type Kind = ReturnType<typeof getKind>;
/** At most this many tiles to throw away for Pure and for Mixed one suit to count as a route. */
const PURE_OFF = 2;
const MIXED_OFF = 3;
const SUITS = ['characters', 'bamboo', 'dots'] as const;
const seatNumber = (seat: Seat) => SEATS.indexOf(seat) + 1;

/** Faan from Flowers and Seasons, which can't change except by drawing more. */
function bonusRoutes(bonus: readonly Kind[], seat: Seat): FaanRoute[] {
  if (bonus.length === 0) return [{ patternId: 'noBonus', faan: 1 }];
  const out: FaanRoute[] = [];
  for (const type of ['flower', 'season'] as const) {
    const mine = bonus.filter((k) => k.category === 'bonus' && k.bonusType === type);
    const Type = type === 'flower' ? 'Flower' : 'Season';
    if (mine.length === 4) out.push({ patternId: `all${Type}s`, faan: 2 });
    else if (mine.some((k) => k.category === 'bonus' && k.seatNumber === seatNumber(seat)))
      out.push({ patternId: `own${Type}`, faan: 1 });
  }
  return out;
}

/** What a Pung of this honour is worth to the seat: Dragons 1; seat and prevailing wind 1 each. */
function honourValue(k: Kind, seat: Seat, roundWind: Seat): number {
  if (k.category !== 'honor') return 0;
  if (k.honorType === 'dragon') return 1;
  return (k.honor === seat ? 1 : 0) + (k.honor === roundWind ? 1 : 0);
}

const sum = (routes: FaanRoute[]) => routes.reduce((n, r) => n + r.faan, 0);

/**
 * How many faan `hand` can still reach (a plausible best, not a promise), for the seat whose
 * wind is `seat`. Two plans are compared: a Chow hand (All Chows, concealed, one suit) and a
 * Pung hand (honour Pungs, All Pungs, one suit). Winning by self-draw and other chance faan are
 * not counted.
 */
export function faanOutlook(hand: OutlookHand, seat: Seat, rules: RuleSet): FaanOutlook {
  const counts = toCounts(hand.concealed);
  const meldKinds = hand.melds.map((m) => getKind(kindOf(m.tiles[0] as TileId)));
  const concealedKinds = hand.concealed.map((t) => getKind(kindOf(t)));
  const base = bonusRoutes(
    hand.bonus.map((t) => getKind(kindOf(t))),
    seat,
  );
  if (hand.melds.every((m) => m.concealed)) base.push({ patternId: 'concealed', faan: 1 });

  // One suit: the suit with the most tiles, if what's left of the others can be thrown away.
  const all = [
    ...concealedKinds,
    ...hand.melds.flatMap((m) => m.tiles.map((t) => getKind(kindOf(t)))),
  ];
  const suitCount = (s: string) => all.filter((k) => k.category === 'suit' && k.suit === s).length;
  const suit = [...SUITS].sort((a, b) => suitCount(b) - suitCount(a))[0] as string;
  const meldsFit = meldKinds.every(
    (k) => k.category === 'honor' || (k.category === 'suit' && k.suit === suit),
  );
  const off = concealedKinds.filter((k) => k.category === 'suit' && k.suit !== suit).length;
  const honours = all.filter((k) => k.category === 'honor').length;
  const suitRoute = (allowHonours: boolean): FaanRoute[] => {
    if (!meldsFit) return [];
    if (off + honours <= PURE_OFF && meldKinds.every((k) => k.category !== 'honor'))
      return [{ patternId: 'pureOneSuit', faan: 7 }];
    if (allowHonours && off <= MIXED_OFF) return [{ patternId: 'mixedOneSuit', faan: 3 }];
    return [];
  };

  // The Chow plan.
  const chowPlan = [...base];
  const pungMelds = hand.melds.filter((m) => m.type === 'pung' || m.type === 'kong').length;
  const honourKinds = new Set(
    concealedKinds.filter((k) => k.category === 'honor').map((k) => k.id),
  );
  if (pungMelds === 0 && honourKinds.size <= 1) chowPlan.push({ patternId: 'allChows', faan: 1 });
  chowPlan.push(...suitRoute(false));

  // The Pung plan.
  const pungPlan = [...base];
  for (const m of hand.melds) {
    if (m.type !== 'pung' && m.type !== 'kong') continue;
    const v = honourValue(getKind(kindOf(m.tiles[0] as TileId)), seat, hand.roundWind);
    if (v > 0) pungPlan.push({ patternId: 'honourPung', faan: v });
  }
  const seen = toCounts(hand.visible ?? []);
  for (let i = 0; i < counts.length; i++) {
    const c = counts[i] ?? 0;
    if (c < 2 || (c === 2 && (seen[i] ?? 0) >= 2)) continue;
    const v = honourValue(getKind(kindAtIndex(i)), seat, hand.roundWind);
    if (v > 0) pungPlan.push({ patternId: 'honourPung', faan: v });
  }
  // All Pungs: no Chows yet, and at least four pairs or Pungs to build on.
  const groups = counts.filter((c) => c >= 2).length + pungMelds;
  if (pungMelds === hand.melds.length && groups >= 4)
    pungPlan.push({ patternId: 'allPungs', faan: 3 });
  pungPlan.push(...suitRoute(true));

  const best = sum(pungPlan) > sum(chowPlan) ? pungPlan : chowPlan;
  return { bestReachable: Math.min(sum(best), rules.limit), routes: best };
}

const outlookOf = (
  state: HandState,
  seat: Seat,
  concealed: readonly TileId[],
  melds: readonly Meld[],
  rules: RuleSet,
) =>
  faanOutlook(
    {
      concealed,
      melds,
      bonus: state.players[seat].bonus,
      roundWind: state.roundWind,
      visible: visibleTo(state, seat),
    },
    seatWindOf(seat, state.dealer),
    rules,
  ).bestReachable;

/** How much a winning tile that is legal only by self-draw counts, against one legal on a discard. */
const SELF_WEIGHT = 1 / 3;

/**
 * For a ready hand (`concealed` one tile short): how good its legal winning tiles are. Each unseen
 * tile that completes a hand worth the minimum on a discard counts 1; one that is legal only by
 * self-draw counts a third, since three players discard for every tile you draw. 0 means no tile
 * can legally complete the hand.
 */
export function legalWaitCount(
  state: HandState,
  seat: Seat,
  concealed: readonly TileId[],
  rules: RuleSet,
  /** Count only tiles that are legal on a discard. */
  discardOnly = false,
): number {
  const p = state.players[seat];
  const visible = [...visibleTo(state, seat), ...concealed];
  const waits = analyzeHand({ concealed, melds: p.melds, visible }, rules).waits;
  if (!waits) return 0;
  const seen = toCounts(visible);
  const other = SEATS.find((x) => x !== seat) as Seat;
  let n = 0;
  for (const k of waits.kinds) {
    const t = tileId(k, 3);
    const held = [...concealed, t];
    const left = 4 - (seen[kindIndex(k)] ?? 0);
    if (evaluateHand(state, seat, 'discard', held, t, rules, other).meetsMinimum) n += left;
    else if (!discardOnly && evaluateHand(state, seat, 'selfDraw', held, t, rules).meetsMinimum)
      n += left * SELF_WEIGHT;
  }
  return n;
}

/**
 * Tuning, measured on seeds 1–1000 against HR-8 (tests/simulation/hk-hands.sim.test.ts): early in
 * the hand (more than EARLY_WALL tiles in the live wall) a ready hand with less than GOOD_WAIT
 * legal winning tiles is not settled for; a Dragon or a wind worth a faan to the seat is
 * HONOUR_KEEP more useful; between equal discards, up to ROOM faan above the minimum are worth
 * keeping; and a hand with SUIT_LEAN or more tiles of one suit and honours (its sets all fitting)
 * finds the other suits' tiles SUIT_DROP less useful. With these, seeds 1–1000 give 44.3%
 * ready-hand conversion and 20.7% drawn hands (Chinese Classical: 41.4% and 9.6%).
 */
const GOOD_WAIT = 2;
const EARLY_WALL = 40;
const HONOUR_KEEP = 3;
const ROOM = 2;
const SUIT_LEAN = 8;
const SUIT_DROP = 3;

const without = (tiles: readonly TileId[], gone: readonly TileId[]) => {
  const rest = [...tiles];
  for (const t of gone) rest.splice(rest.indexOf(t), 1);
  return rest;
};

/**
 * The discard that best keeps a route to the minimum: a ready hand with the most legal winning
 * tiles; otherwise, among the discards that keep a route, the fewest tiles from ready, then the
 * least useful tile.
 */
export function planDiscard(
  state: HandState,
  seat: Seat,
  legal: GameAction[],
  rules: RuleSet,
  rng: () => number,
): GameAction | undefined {
  const p = state.players[seat];
  const discards = legal.filter(
    (a): a is Extract<GameAction, { type: 'discard' }> => a.type === 'discard',
  );
  if (discards.length === 0) return undefined;
  const useful = tileUsefulness(p.concealed, visibleTo(state, seat));
  // A hand leaning to one suit throws the other suits first (Mixed or Pure one suit).
  const mine = [...p.concealed, ...p.melds.flatMap((m) => m.tiles)].map((t) => getKind(kindOf(t)));
  const inSuit = (x: string) => mine.filter((k) => k.category === 'suit' && k.suit === x).length;
  const focus = [...SUITS].sort((a, b) => inSuit(b) - inSuit(a))[0] as string;
  const fits = p.melds.every((m) => {
    const k = getKind(kindOf(m.tiles[0] as TileId));
    return k.category === 'honor' || (k.category === 'suit' && k.suit === focus);
  });
  const leaning =
    fits && inSuit(focus) + mine.filter((k) => k.category === 'honor').length >= SUIT_LEAN;
  const offSuit = (tile: TileId) => {
    const k = getKind(kindOf(tile));
    return leaning && k.category === 'suit' && k.suit !== focus;
  };
  // Early in the hand, don't settle for a wait with few legal winning tiles.
  const goodWait = state.wall.live.length > EARLY_WALL ? GOOD_WAIT : Number.EPSILON;
  const byKind = new Map<
    string,
    { a: (typeof discards)[number]; sh: number; route: number; waits: number; use: number }
  >();
  for (const a of discards) {
    const k = kindOf(a.tile);
    if (byKind.has(k)) continue;
    const rest = without(p.concealed, [a.tile]);
    const raw = shanten(rest, p.melds.length);
    const waits = raw === 0 ? legalWaitCount(state, seat, rest, rules) : 0;
    // A ready hand that no tile can legally complete is still a tile away from a win.
    const sh = raw === 0 && waits < goodWait ? 1 : raw;
    byKind.set(k, {
      a,
      sh,
      route: outlookOf(state, seat, rest, p.melds, rules),
      waits,
      use:
        (useful.find((u) => u.tile === a.tile)?.usefulness ?? 0) +
        (honourValue(getKind(k), seatWindOf(seat, state.dealer), state.roundWind) > 0
          ? HONOUR_KEEP
          : 0) -
        (offSuit(a.tile) ? SUIT_DROP : 0),
    });
  }
  const options = [...byKind.values()];
  const ready = options.filter((o) => o.waits >= goodWait);
  const pool =
    ready.length > 0
      ? ready.filter((o) => o.waits === Math.max(...ready.map((r) => r.waits)))
      : (() => {
          const min = rules.minimumToWin;
          // Losing every route to the minimum costs as much as a step away from ready.
          const cost = (o: { sh: number; route: number }) => o.sh + (o.route >= min ? 0 : 1);
          const best = Math.min(...options.map(cost));
          const closest = options.filter((o) => cost(o) === best);
          // Headroom above the minimum leaves more winning tiles legal later.
          const room = (o: { route: number }) => Math.min(o.route, min + ROOM);
          const top = Math.max(...closest.map(room));
          return closest.filter((o) => room(o) === top);
        })();
  const low = Math.min(...pool.map((o) => o.use));
  const ties = pool.filter((o) => o.use === low);
  return ties[Math.floor(rng() * ties.length)]?.a;
}

/**
 * Whether to make a Pung, Kong or Chow claim: only if the hand afterwards still has a route to
 * the minimum and is no further from ready, and never from a ready hand that can already win.
 */
export function planClaim(
  state: HandState,
  seat: Seat,
  legal: GameAction[],
  rules: RuleSet,
): GameAction | undefined {
  const p = state.players[seat];
  const d = state.lastDiscard;
  if (!d) return undefined;
  const raw = shanten(p.concealed, p.melds.length);
  const readyNow = raw === 0 && legalWaitCount(state, seat, p.concealed, rules) > 0;
  if (readyNow) return undefined;
  const now = raw === 0 ? 1 : raw;
  const claims = legal.filter(
    (a): a is Extract<GameAction, { type: 'claim' }> =>
      a.type === 'claim' && (a.claim === 'kong' || a.claim === 'pung' || a.claim === 'chow'),
  );
  let best: { a: GameAction; route: number; sh: number } | undefined;
  for (const a of claims) {
    const type = a.claim as 'kong' | 'pung' | 'chow';
    const meld: Meld = { type, tiles: [...a.tiles, d.tile], concealed: false };
    const rest = without(p.concealed, a.tiles);
    const melds = [...p.melds, meld];
    const route = outlookOf(state, seat, rest, melds, rules);
    // After a Pung or Chow the hand has one tile to discard; a Kong draws a replacement.
    let sh = shanten(rest, melds.length);
    if (sh === 0 && type !== 'kong') {
      // Ready after the discard: worth it only if some discard leaves a legal winning tile.
      const after: HandState = {
        ...state,
        players: { ...state.players, [seat]: { ...p, concealed: rest, melds } },
      };
      const kinds = [...new Set(rest.map((t) => kindOf(t)))];
      const legalAfter = kinds.some((k) => {
        const t = rest.find((x) => kindOf(x) === k) as TileId;
        const left = without(rest, [t]);
        return (
          shanten(left, melds.length) === 0 && legalWaitCount(after, seat, left, rules, true) > 0
        );
      });
      if (legalAfter) return a;
      sh = 1;
    }
    if (route < rules.minimumToWin) continue;
    if (sh > now) continue;
    if (!best || route > best.route || (route === best.route && sh < best.sh))
      best = { a, route, sh };
  }
  return best?.a;
}
