/**
 * The hand reducer (FR-027–FR-031; data-model.md §3 HandPhase state machine). Pure: returns a new
 * state, or the rule an illegal action breaks. `apply` accepts exactly the actions in
 * `legalActions` (G-1), because both use `explainIllegal`.
 */
import { kindOf } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { fail, ok } from '@/engine/rules/types';
import type { Result, RuleSet } from '@/engine/rules/types';
import { resolveClaims } from './claims';
import { isBonus, must } from './deal';
import { explainIllegal } from './explainIllegal';
import { scoreWin } from './scoreOutcome';
import { seatsFrom } from './seats';
import { drawLive, drawLoose } from './wall';
import type { GameAction, HandState } from './types';

const take = (hand: TileId[], tiles: readonly TileId[]) => {
  for (const t of tiles) hand.splice(hand.indexOf(t), 1);
};

/** Bonus tiles drawn during play are set aside and replaced at once (CC-SETUP-BONUS-REPLACE). */
function replaceBonus(s: HandState, seat: Seat): void {
  const p = s.players[seat];
  for (let i = p.concealed.findIndex(isBonus); i !== -1; i = p.concealed.findIndex(isBonus)) {
    p.bonus.push(...p.concealed.splice(i, 1));
    const d = drawLoose(s.wall);
    if (!d) return endInDraw(s);
    s.wall = d.wall;
    p.concealed.push(d.tile);
  }
}

/** The replacement draw after any Kong (CC-KONG-REPLACEMENT, G-5). */
function replacementDraw(s: HandState, seat: Seat): void {
  const d = drawLoose(s.wall);
  if (!d) return endInDraw(s);
  s.wall = d.wall;
  s.players[seat].concealed.push(d.tile);
  s.kongReplacement = true;
  replaceBonus(s, seat);
  if (s.phase !== 'ended') {
    s.phase = 'awaitingAction';
    s.turn = seat;
  }
}

function endInDraw(s: HandState): void {
  s.phase = 'ended';
  s.outcome = { type: 'draw', reason: 'wallExhausted' };
  delete s.lastDiscard;
  s.pendingClaims = {};
}

/** Every other seat has decided about the discard (or the added Kong tile). */
function settleClaims(s: HandState, rules: RuleSet): void {
  const d = must(s.lastDiscard, 'claims without a discard');
  const deciding = seatsFrom(d.by).slice(1);
  if (!deciding.every((x) => s.pendingClaims[x])) return;
  const res = resolveClaims(s.pendingClaims, d.by, rules);
  const robbing = s.phase === 'robbingWindow';
  s.pendingClaims = {};
  delete s.lastDiscard;

  if (res.kind === 'nextDraw') {
    if (robbing) return replacementDraw(s, d.by);
    if (s.wall.live.length === 0) return endInDraw(s);
    s.turn = res.seat;
    s.phase = 'awaitingDraw';
    return;
  }

  const claimer = s.players[res.seat];
  const from = s.players[d.by];
  if (robbing) {
    // The added tile is taken back: the Kong goes back to being a Pung.
    const kong = must(
      from.melds.find((m) => m.type === 'kong' && m.tiles.includes(d.tile)),
      'robbed Kong not found',
    );
    kong.tiles = kong.tiles.filter((t) => t !== d.tile);
    kong.type = 'pung';
    delete kong.kongKind;
  } else {
    from.taken.push(from.discards.lastIndexOf(d.tile));
  }

  const { decision } = res;
  if (decision.claim === 'win') {
    claimer.concealed.push(d.tile);
    s.phase = 'ended';
    s.turn = res.seat;
    s.outcome = {
      type: 'win',
      winner: res.seat,
      by: robbing ? 'robbingKong' : 'discard',
      from: d.by,
    };
    return;
  }
  take(claimer.concealed, decision.tiles);
  claimer.melds.push({
    type: decision.claim,
    tiles: [...decision.tiles, d.tile],
    concealed: false,
    claimedFrom: d.by,
    ...(decision.claim === 'kong' ? { kongKind: 'claimed' as const } : {}),
  });
  s.turn = res.seat;
  if (decision.claim === 'kong') return replacementDraw(s, res.seat);
  s.phase = 'awaitingAction';
}

export function apply(state: HandState, action: GameAction, rules: RuleSet): Result<HandState> {
  const v = explainIllegal(state, action, rules);
  if (v) return fail(v.ruleId, v.params);
  // Actions are never changed once taken, so the history is copied without cloning each one.
  const { history, ...rest } = state;
  const s: HandState = { ...structuredClone(rest), history: [...history, action] };
  const p = s.players[action.seat];

  switch (action.type) {
    case 'draw': {
      const d = drawLive(s.wall);
      if (!d) {
        endInDraw(s);
        break;
      }
      s.wall = d.wall;
      p.concealed.push(d.tile);
      delete s.kongReplacement;
      s.phase = 'awaitingAction';
      replaceBonus(s, action.seat);
      break;
    }
    case 'discard':
      take(p.concealed, [action.tile]);
      p.discards.push(action.tile);
      s.lastDiscard = { tile: action.tile, by: action.seat };
      s.pendingClaims = {};
      s.phase = 'awaitingClaims';
      break;
    case 'declareWin':
      s.phase = 'ended';
      s.outcome = { type: 'win', winner: action.seat, by: 'selfDraw' };
      break;
    case 'declareKong':
      take(p.concealed, action.tiles);
      p.melds.push({
        type: 'kong',
        tiles: [...action.tiles],
        concealed: true,
        kongKind: 'concealed',
      });
      replacementDraw(s, action.seat);
      break;
    case 'addToPung': {
      // explainIllegal has checked that the Pung exists.
      const pung = must(
        p.melds.find(
          (m) => m.type === 'pung' && kindOf(m.tiles[0] as TileId) === kindOf(action.tile),
        ),
        'no Pung to add to',
      );
      take(p.concealed, [action.tile]);
      pung.type = 'kong';
      pung.kongKind = 'added';
      pung.tiles.push(action.tile);
      if (rules.allowRobbingKong) {
        s.phase = 'robbingWindow';
        s.lastDiscard = { tile: action.tile, by: action.seat };
        s.pendingClaims = {};
      } else replacementDraw(s, action.seat);
      break;
    }
    case 'claim':
      s.pendingClaims[action.seat] = { claim: action.claim, tiles: [...action.tiles] };
      settleClaims(s, rules);
      break;
    case 'pass':
      s.pendingClaims[action.seat] = { claim: 'pass' };
      settleClaims(s, rules);
      break;
  }
  if (s.outcome?.type === 'win' && !s.outcome.breakdown) {
    const scored = must(scoreWin(s, rules) ?? undefined, 'win without a score');
    s.outcome.breakdown = scored.breakdown;
    s.outcome.settlement = scored.settlement;
  }
  return ok(s);
}

/** Tiles a seat holds, counting melds (a Kong counts as 3 for the 13-tile rule). */
export function heldCount(s: HandState, seat: Seat): { tiles: number; kongs: number } {
  const p = s.players[seat];
  const kongs = p.melds.filter((m) => m.type === 'kong').length;
  return { tiles: p.concealed.length + p.melds.reduce((n, m) => n + m.tiles.length, 0), kongs };
}
