/**
 * The beginner computer player (research R7). Simple and always legal: every choice is taken from
 * legalActions.
 */
import { getKind, kindOf } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { legalActions } from '@/engine/game/legalActions';
import { seatWindOf } from '@/engine/game/seats';
import type { GameAction, HandState } from '@/engine/game/types';
import type { RuleSet } from '@/engine/rules/types';
import { planClaim, planDiscard } from './faanPlan';
import type { OpponentPolicy } from './policy';
import { visibleTo } from './policy';
import { shanten } from './shanten';
import { tileUsefulness } from './usefulness';

/** A seat's wind for this hand (re-exported from the game engine for the AI's callers). */
export const seatWind = seatWindOf;

/** Dragons, your seat wind and the prevailing wind: Pungs of these score doubles. */
export function isValuableHonor(tile: TileId, state: HandState, seat: Seat): boolean {
  const k = getKind(kindOf(tile));
  if (k.category !== 'honor') return false;
  if (k.honorType === 'dragon') return true;
  return k.honor === seatWind(seat, state.dealer) || k.honor === state.roundWind;
}

/**
 * Shanten after a Chow claim. The hand then holds one tile more than a waiting hand; the formula
 * already allows for the best discard, so one search is enough.
 */
function shantenAfterChow(state: HandState, seat: Seat, tiles: readonly TileId[]): number {
  const p = state.players[seat];
  const rest = [...p.concealed];
  for (const t of tiles) rest.splice(rest.indexOf(t), 1);
  return shanten(rest, p.melds.length + 1);
}

/** The discard with the lowest usefulness; ties broken by the rng. */
export function pickDiscard(
  state: HandState,
  seat: Seat,
  legal: GameAction[],
  rng: () => number,
): GameAction {
  const discards = legal.filter(
    (a): a is Extract<GameAction, { type: 'discard' }> => a.type === 'discard',
  );
  const scores = tileUsefulness(state.players[seat].concealed, visibleTo(state, seat));
  const score = (t: TileId) => scores.find((x) => x.tile === t)?.usefulness ?? 0;
  const low = Math.min(...discards.map((a) => score(a.tile)));
  const ties = discards.filter((a) => score(a.tile) === low);
  return ties[Math.floor(rng() * ties.length)] ?? (legal[0] as GameAction);
}

export function chooseBeginner(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  rng: () => number,
): GameAction {
  const legal = legalActions(state, seat, rules);
  const first = legal[0];
  if (!first) throw new Error(`${seat} has no legal action`);
  const find = (pred: (a: GameAction) => boolean) => legal.find(pred);

  const win = find((a) => a.type === 'declareWin' || (a.type === 'claim' && a.claim === 'win'));
  if (win) return win;

  // A rule set with a minimum to win: keep a route to it (faanPlan.ts). Otherwise, as before.
  if (rules.minimumToWin > 0) {
    if (state.phase === 'awaitingClaims' || state.phase === 'robbingWindow')
      return planClaim(state, seat, legal, rules) ?? find((a) => a.type === 'pass') ?? first;
    if (state.phase === 'awaitingAction') {
      const kong = find((a) => a.type === 'declareKong' || a.type === 'addToPung');
      if (kong) return kong;
      return planDiscard(state, seat, legal, rules, rng) ?? first;
    }
    return first;
  }

  if (state.phase === 'awaitingClaims' || state.phase === 'robbingWindow') {
    const pass = find((a) => a.type === 'pass') ?? first;
    const d = state.lastDiscard;
    if (!d) return pass;
    const kong = find((a) => a.type === 'claim' && a.claim === 'kong');
    const pung = find((a) => a.type === 'claim' && a.claim === 'pung');
    if (isValuableHonor(d.tile, state, seat)) return kong ?? pung ?? pass;
    if ((kong ?? pung) && rng() < 0.5) return kong ?? (pung as GameAction);
    const chows = legal.filter(
      (a): a is Extract<GameAction, { type: 'claim' }> => a.type === 'claim' && a.claim === 'chow',
    );
    if (chows.length === 0) return pass;
    const p = state.players[seat];
    const now = shanten(p.concealed, p.melds.length);
    return chows.find((a) => shantenAfterChow(state, seat, a.tiles) <= now) ?? pass;
  }

  if (state.phase === 'awaitingAction') {
    const kong = find((a) => a.type === 'declareKong' || a.type === 'addToPung');
    if (kong) return kong;
    return pickDiscard(state, seat, legal, rng);
  }
  return first;
}

export const beginnerPolicy: OpponentPolicy = { id: 'beginner', choose: chooseBeginner };
