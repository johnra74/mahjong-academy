/**
 * Why an action is not allowed, as the Rules Reference section it breaks (FR-031). `legalActions`
 * is defined as the candidate actions this accepts, so the two can never disagree (G-1).
 */
import { kindOf } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';
import type { RuleId, RuleSet, RuleViolation } from '@/engine/rules/types';
import { validateMeld } from '@/engine/rules/validateMeld';
import { evaluateWin } from './evaluateWin';
import type { WinEvaluation } from './evaluateWin';
import { nextSeat } from './seats';
import type { GameAction, HandState } from './types';

const v = (ruleId: RuleId, params?: Record<string, string>): RuleViolation =>
  params ? { ruleId, params } : { ruleId };

/** True when every tile is in `hand`, counting copies. */
function holds(hand: readonly TileId[], tiles: readonly TileId[]): boolean {
  const left = [...hand];
  for (const t of tiles) {
    const i = left.indexOf(t);
    if (i === -1) return false;
    left.splice(i, 1);
  }
  return true;
}

/**
 * A win is legal when the hand is complete and, in a rule set with a minimum, worth at least the
 * minimum (FR-HK-008). The minimum check runs only when there is one, so a rule set without a
 * minimum never reaches it.
 */
function winViolation(e: WinEvaluation, rules: RuleSet): RuleViolation | null {
  if (!e.complete) return v(rules.ruleIds.HAND_FOUR_SETS_PAIR);
  if (rules.minimumToWin > 0 && !e.meetsMinimum) {
    const id = rules.ruleIds.WIN_MINIMUM_FAAN;
    if (!id) throw new Error(`${rules.id} has a minimum to win but no rule id for it`);
    return v(id, {
      faan: String(e.breakdown?.faan ?? 0),
      minimum: String(rules.minimumToWin),
    });
  }
  return null;
}

export function explainIllegal(
  state: HandState,
  action: GameAction,
  rules: RuleSet,
): RuleViolation | null {
  const RULE_IDS = rules.ruleIds;
  const p = state.players[action.seat];
  if (state.phase === 'ended') return v(RULE_IDS.TURN_ORDER, { reason: 'handOver' });

  if (action.type === 'claim' || action.type === 'pass') {
    const d = state.lastDiscard;
    const robbing = state.phase === 'robbingWindow';
    if ((state.phase !== 'awaitingClaims' && !robbing) || !d)
      return v(RULE_IDS.CLAIM_WINDOW, { reason: 'noDiscard' });
    if (d.by === action.seat) return v(RULE_IDS.CLAIM_WINDOW, { reason: 'ownDiscard' });
    if (state.pendingClaims[action.seat])
      return v(RULE_IDS.CLAIM_WINDOW, { reason: 'alreadyDecided' });
    if (action.type === 'pass') return null;
    if (!holds(p.concealed, action.tiles))
      return v(RULE_IDS.CLAIM_WINDOW, { reason: 'tilesNotHeld' });
    // The tile added to a Kong can only be taken to win (CC-KONG-ROBBING); so can the last
    // discard once the live wall is empty (CC-WALL-EXHAUSTED).
    if (action.claim !== 'win' && robbing) return v(RULE_IDS.KONG_ROBBING);
    if (action.claim !== 'win' && action.claim !== 'kong' && state.wall.live.length === 0)
      return v(RULE_IDS.WALL_EXHAUSTED);
    const withDiscard = [...action.tiles, d.tile];
    switch (action.claim) {
      case 'chow': {
        if (nextSeat(d.by) !== action.seat) return v(RULE_IDS.CLAIM_CHOW_FROM_LEFT, { from: d.by });
        const r = validateMeld(withDiscard, 'chow', RULE_IDS);
        return r.ok ? null : r.violation;
      }
      case 'pung':
      case 'kong': {
        const r = validateMeld(withDiscard, action.claim, RULE_IDS);
        if (!r.ok)
          return v(action.claim === 'pung' ? RULE_IDS.CLAIM_PUNG_ANY : RULE_IDS.CLAIM_KONG_ANY);
        if (action.claim === 'kong' && state.wall.live.length === 0)
          return v(RULE_IDS.KONG_REPLACEMENT);
        return null;
      }
      case 'win': {
        // The tiles of a winning claim are the whole concealed hand.
        if (action.tiles.length !== p.concealed.length)
          return v(RULE_IDS.CLAIM_WINDOW, { reason: 'tilesNotHeld' });
        const by = robbing ? 'robbingKong' : 'discard';
        return winViolation(evaluateWin(state, action.seat, by, d.tile, rules), rules);
      }
    }
  }

  if (action.seat !== state.turn) return v(RULE_IDS.TURN_NOT_YOUR_TURN, { turn: state.turn });

  switch (action.type) {
    case 'draw':
      return state.phase === 'awaitingDraw' ? null : v(RULE_IDS.TURN_DRAW, { reason: 'notNow' });
    case 'discard':
      if (state.phase !== 'awaitingAction') return v(RULE_IDS.TURN_DISCARD, { reason: 'notNow' });
      return p.concealed.includes(action.tile)
        ? null
        : v(RULE_IDS.TURN_DISCARD, { reason: 'notInHand' });
    case 'declareWin': {
      if (state.phase !== 'awaitingAction') return v(RULE_IDS.TURN_ORDER, { reason: 'notNow' });
      const drawn = p.concealed.at(-1);
      if (drawn === undefined) return v(RULE_IDS.HAND_FOUR_SETS_PAIR);
      return winViolation(evaluateWin(state, action.seat, 'selfDraw', drawn, rules), rules);
    }
    case 'declareKong': {
      if (state.phase !== 'awaitingAction') return v(RULE_IDS.KONG_CONCEALED, { reason: 'notNow' });
      const r = validateMeld(action.tiles, 'kong', RULE_IDS);
      if (!r.ok || !holds(p.concealed, action.tiles)) return v(RULE_IDS.KONG_CONCEALED);
      return state.wall.live.length > 0 ? null : v(RULE_IDS.KONG_REPLACEMENT);
    }
    case 'addToPung': {
      if (state.phase !== 'awaitingAction') return v(RULE_IDS.KONG_ADDED, { reason: 'notNow' });
      const pung = p.melds.find(
        (m) => m.type === 'pung' && kindOf(m.tiles[0] as TileId) === kindOf(action.tile),
      );
      if (!pung || !p.concealed.includes(action.tile)) return v(RULE_IDS.KONG_ADDED);
      return state.wall.live.length > 0 ? null : v(RULE_IDS.KONG_REPLACEMENT);
    }
  }
}
