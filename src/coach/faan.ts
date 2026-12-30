/**
 * Coaching for rule sets scored in faan (Hong Kong, FR-HK-011): the faan outlook, warnings about
 * claims that leave no route to the minimum, and complete hands worth too little. Every message
 * cites the hand's own rule set (FR-HK-007).
 */
import { SEATS, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { faanOutlook } from '@/engine/ai/faanPlan';
import type { FaanRoute } from '@/engine/ai/faanPlan';
import { visibleTo } from '@/engine/ai/policy';
import { evaluateHand, evaluateWin } from '@/engine/game/evaluateWin';
import { seatWindOf } from '@/engine/game/seats';
import type { GameAction, HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { Meld, RuleId, RuleSet } from '@/engine/rules/types';
import { patternById } from '@/engine/rulesets/hong-kong/patterns';
import type { Explanation } from './explanation';

const HOW = { chow: 'for a Chow', pung: 'for a Pung', kong: 'for a Kong' } as const;

/** The patterns on a route, by name: "Mixed one suit and Concealed hand". */
export function routeText(routes: readonly FaanRoute[]): string {
  const names = [...new Set(routes.map((r) => r.patternId))].map((id) =>
    id === 'honourPung' ? 'a Pung of Dragons or of your winds' : (patternById(id)?.name.en ?? id),
  );
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`;
}

/** The rule behind the route's biggest pattern, or the minimum itself. */
export function routeRuleId(routes: readonly FaanRoute[], rules: RuleSet): RuleId {
  const top = [...routes].sort((a, b) => b.faan - a.faan)[0];
  const id = top?.patternId === 'honourPung' ? 'dragon' : top?.patternId;
  return patternById(id ?? '')?.ruleId ?? minimumRule(rules);
}

function minimumRule(rules: RuleSet): RuleId {
  const id = rules.ruleIds.WIN_MINIMUM_FAAN;
  if (!id) throw new Error(`${rules.id} has no minimum-faan rule`);
  return id;
}

export function outlookFor(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  concealed: readonly TileId[] = state.players[seat].concealed,
  melds: readonly Meld[] = state.players[seat].melds,
) {
  return faanOutlook(
    {
      concealed,
      melds,
      bonus: state.players[seat].bonus,
      roundWind: state.roundWind,
      visible: visibleTo(state, seat),
    },
    seatWindOf(seat, state.dealer),
    rules,
  );
}

const without = (tiles: readonly TileId[], gone: readonly TileId[]) => {
  const rest = [...tiles];
  for (const t of gone) rest.splice(rest.indexOf(t), 1);
  return rest;
};

/** A complete hand that is refused for being under the minimum, as a coach message. */
export function belowMinimum(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  legal: readonly GameAction[],
): Explanation | null {
  const p = state.players[seat];
  const d = state.lastDiscard;
  const claiming = state.phase === 'awaitingClaims' || state.phase === 'robbingWindow';
  let e;
  if (claiming && d && d.by !== seat) {
    if (legal.some((a) => a.type === 'claim' && a.claim === 'win')) return null;
    const by = state.phase === 'robbingWindow' ? 'robbingKong' : 'discard';
    e = evaluateWin(state, seat, by, d.tile, rules);
  } else if (state.phase === 'awaitingAction' && state.turn === seat) {
    if (legal.some((a) => a.type === 'declareWin')) return null;
    const drawn = p.concealed.at(-1);
    if (!drawn) return null;
    e = evaluateWin(state, seat, 'selfDraw', drawn, rules);
  } else return null;
  if (!e.complete || e.meetsMinimum) return null;
  return {
    templateId: 'hk.belowMinimum',
    params: { faan: e.breakdown?.faan ?? 0, minimum: rules.minimumToWin },
    ruleId: minimumRule(rules),
  };
}

/** Warnings for the claims on offer that would leave no route to the minimum. */
export function claimWarnings(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  legal: readonly GameAction[],
): Explanation[] {
  const d = state.lastDiscard;
  if (!d) return [];
  const p = state.players[seat];
  if (outlookFor(state, seat, rules).bestReachable < rules.minimumToWin) return [];
  const out: Explanation[] = [];
  const seen = new Set<string>();
  for (const a of legal) {
    if (a.type !== 'claim' || a.claim === 'win' || seen.has(a.claim)) continue;
    const meld: Meld = { type: a.claim, tiles: [...a.tiles, d.tile], concealed: false };
    const after = outlookFor(state, seat, rules, without(p.concealed, a.tiles), [...p.melds, meld]);
    if (after.bestReachable >= rules.minimumToWin) continue;
    seen.add(a.claim);
    out.push({
      templateId: 'hk.claimWarning',
      tiles: [d.tile],
      params: { how: HOW[a.claim], minimum: rules.minimumToWin },
      ruleId: minimumRule(rules),
    });
  }
  return out;
}

/** Whether a ready hand's waits can make a legal win, and (on your turn) the faan outlook. */
export function turnMoments(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  withOutlook = true,
): Explanation[] {
  const p = state.players[seat];
  const out: Explanation[] = [];
  const minimum = rules.minimumToWin;
  if (p.concealed.length % 3 === 1) {
    const waits = analyzeHand({ concealed: p.concealed, melds: p.melds }, rules).waits;
    if (waits) {
      const other = SEATS.find((x) => x !== seat) as Seat;
      const legal = waits.kinds.filter((k) => {
        const t = tileId(k, 3);
        const held = [...p.concealed, t];
        return (
          evaluateHand(state, seat, 'discard', held, t, rules, other).meetsMinimum ||
          evaluateHand(state, seat, 'selfDraw', held, t, rules).meetsMinimum
        );
      });
      out.push(
        legal.length > 0
          ? {
              templateId: 'hk.readyLegal',
              tiles: legal,
              params: { minimum },
              ruleId: rules.ruleIds.HAND_WAITS,
            }
          : { templateId: 'hk.readyTooFew', params: { minimum }, ruleId: minimumRule(rules) },
      );
    }
  }
  if (!withOutlook) return out;
  const o = outlookFor(state, seat, rules);
  out.push(
    o.bestReachable >= minimum
      ? {
          templateId: 'hk.outlook',
          params: { faan: o.bestReachable, routes: routeText(o.routes), minimum },
          ruleId: routeRuleId(o.routes, rules),
        }
      : { templateId: 'hk.outlookShort', params: { minimum }, ruleId: minimumRule(rules) },
  );
  return out;
}

/** The faan of the win on offer, for the Hint. */
export function winFaan(state: HandState, seat: Seat, rules: RuleSet, a: GameAction): number {
  const p = state.players[seat];
  if (a.type === 'declareWin')
    return (
      evaluateWin(state, seat, 'selfDraw', p.concealed.at(-1) as TileId, rules).breakdown?.faan ?? 0
    );
  const d = state.lastDiscard;
  if (!d) return 0;
  const by = state.phase === 'robbingWindow' ? 'robbingKong' : 'discard';
  return evaluateWin(state, seat, by, d.tile, rules).breakdown?.faan ?? 0;
}
