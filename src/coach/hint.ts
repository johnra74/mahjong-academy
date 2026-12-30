/**
 * The Hint button (FR-035): one legal action and why. It thinks like the computer players
 * (src/engine/ai) but never leaves anything to chance.
 */
import type { Seat, TileId } from '@/domain/tiles';
import { isValuableHonor } from '@/engine/ai/beginnerPolicy';
import { planClaim, planDiscard } from '@/engine/ai/faanPlan';
import { visibleTo } from '@/engine/ai/policy';
import { shanten } from '@/engine/ai/shanten';
import { legalActions } from '@/engine/game/legalActions';
import type { GameAction, HandState } from '@/engine/game/types';
import type { RuleSet } from '@/engine/rules/types';
import { compareDiscards, rankDiscards, runnerUp } from './rankDiscards';
import { renderExplanation } from './templates/en';
import type { Explanation } from './explanation';
import { outlookFor, routeRuleId, routeText, winFaan } from './faan';

type Claim = Extract<GameAction, { type: 'claim' }>;
const HOW = { chow: 'for a Chow', pung: 'for a Pung', kong: 'for a Kong', win: 'to win' } as const;

function shantenAfter(state: HandState, seat: Seat, a: Claim): number {
  const p = state.players[seat];
  const rest = [...p.concealed];
  for (const t of a.tiles) rest.splice(rest.indexOf(t), 1);
  return shanten(rest, p.melds.length + 1);
}

export function hint(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
): { action: GameAction; why: Explanation[] } | null {
  // Cite the hand's own variant (FR-HK-007).
  const RULE_IDS = rules.ruleIds;
  const legal = legalActions(state, seat, rules);
  const first = legal[0];
  if (!first) return null;
  const p = state.players[seat];

  const win = legal.find(
    (a) => a.type === 'declareWin' || (a.type === 'claim' && a.claim === 'win'),
  );
  if (win && rules.scoringUnit === 'faan')
    return {
      action: win,
      why: [
        {
          templateId: 'hk.hint.win',
          params: { faan: winFaan(state, seat, rules, win), minimum: rules.minimumToWin },
          ruleId: RULE_IDS.WIN_MINIMUM_FAAN ?? RULE_IDS.HAND_FOUR_SETS_PAIR,
        },
      ],
    };
  if (win)
    return {
      action: win,
      why: [{ templateId: 'coach.hint.win', ruleId: RULE_IDS.HAND_FOUR_SETS_PAIR }],
    };
  if (rules.scoringUnit === 'faan' && state.phase !== 'awaitingDraw')
    return faanHint(state, seat, rules, legal) ?? { action: first, why: [] };

  if (state.phase === 'awaitingDraw') {
    return { action: first, why: [{ templateId: 'coach.hint.draw', ruleId: RULE_IDS.TURN_DRAW }] };
  }

  const d = state.lastDiscard;
  if (d && (state.phase === 'awaitingClaims' || state.phase === 'robbingWindow')) {
    const pass = legal.find((a) => a.type === 'pass') ?? first;
    const claims = legal.filter((a): a is Claim => a.type === 'claim');
    if (claims.length === 0)
      return { action: pass, why: [{ templateId: 'coach.hint.passNothing', tiles: [d.tile] }] };
    const now = shanten(p.concealed, p.melds.length);
    const valuable = isValuableHonor(d.tile, state, seat);
    const ranked = claims
      .map((a) => ({ a, after: shantenAfter(state, seat, a) }))
      .sort(
        (x, y) =>
          x.after - y.after || (x.a.claim === 'chow' ? 1 : 0) - (y.a.claim === 'chow' ? 1 : 0),
      );
    const best = ranked[0];
    if (best && (valuable || best.after < now)) {
      const why = renderExplanation({
        templateId:
          valuable && best.a.claim !== 'chow' ? 'coach.why.claimValuable' : 'coach.why.claimBetter',
      });
      const ruleId =
        best.a.claim === 'chow' ? RULE_IDS.CLAIM_CHOW_FROM_LEFT : RULE_IDS.CLAIM_PUNG_ANY;
      return {
        action: best.a,
        why: [
          {
            templateId: 'coach.hint.claim',
            tiles: [d.tile],
            params: { how: HOW[best.a.claim], why },
            ruleId,
          },
        ],
      };
    }
    return { action: pass, why: [{ templateId: 'coach.hint.pass', tiles: [d.tile] }] };
  }

  const kong = legal.find((a) => a.type === 'declareKong' || a.type === 'addToPung');
  if (kong) {
    const tiles =
      kong.type === 'declareKong'
        ? [kong.tiles[0] as TileId]
        : kong.type === 'addToPung'
          ? [kong.tile]
          : [];
    return {
      action: kong,
      why: [{ templateId: 'coach.hint.kong', tiles, ruleId: RULE_IDS.KONG_CONCEALED }],
    };
  }

  const discards = legal.filter(
    (a): a is Extract<GameAction, { type: 'discard' }> => a.type === 'discard',
  );
  // The same ranking the Module 7 lessons teach (US6), so practice advice matches the lessons.
  const ranked = rankDiscards(
    { concealed: p.concealed, melds: p.melds },
    { discards: visibleTo(state, seat) },
  );
  const pick = ranked[0];
  const action = discards.find((a) => a.tile === pick?.tile) ?? first;
  if (!pick) return { action, why: [] };
  const next = runnerUp(ranked);
  const why = next
    ? renderExplanation(compareDiscards(pick, next, 'coach.discard.versus'))
    : `${renderExplanation(pick.why)}.`;
  return {
    action,
    why: [
      {
        templateId: 'coach.hint.discard',
        tiles: [pick.tile],
        params: { why },
        ruleId: RULE_IDS.TURN_DISCARD,
      },
    ],
  };
}

/**
 * The Hint under a rule set scored in faan (FR-HK-011): it decides exactly as the computer players
 * do (src/engine/ai/faanPlan.ts), so it never advises a claim that leaves no route to the minimum.
 */
function faanHint(
  state: HandState,
  seat: Seat,
  rules: RuleSet,
  legal: GameAction[],
): { action: GameAction; why: Explanation[] } | null {
  const RULE_IDS = rules.ruleIds;
  const minimum = rules.minimumToWin;
  const d = state.lastDiscard;
  if (d && (state.phase === 'awaitingClaims' || state.phase === 'robbingWindow')) {
    const pass = legal.find((a) => a.type === 'pass');
    const claims = legal.filter((a): a is Claim => a.type === 'claim');
    if (!pass) return null;
    if (claims.length === 0)
      return { action: pass, why: [{ templateId: 'coach.hint.passNothing', tiles: [d.tile] }] };
    const claim = planClaim(state, seat, legal, rules) as Claim | undefined;
    if (!claim)
      return {
        action: pass,
        why: [{ templateId: 'hk.hint.pass', tiles: [d.tile], params: { minimum } }],
      };
    const p = state.players[seat];
    const rest = [...p.concealed];
    for (const t of claim.tiles) rest.splice(rest.indexOf(t), 1);
    const o = outlookFor(state, seat, rules, rest, [
      ...p.melds,
      {
        type: claim.claim as 'chow' | 'pung' | 'kong',
        tiles: [...claim.tiles, d.tile],
        concealed: false,
      },
    ]);
    const why = renderExplanation({
      templateId: 'hk.why.claimRoute',
      params: { minimum, routes: routeText(o.routes) },
    });
    return {
      action: claim,
      why: [
        {
          templateId: 'coach.hint.claim',
          tiles: [d.tile],
          params: { how: HOW[claim.claim], why },
          ruleId: claim.claim === 'chow' ? RULE_IDS.CLAIM_CHOW_FROM_LEFT : RULE_IDS.CLAIM_PUNG_ANY,
        },
      ],
    };
  }
  const kong = legal.find((a) => a.type === 'declareKong' || a.type === 'addToPung');
  if (kong) {
    const tiles =
      kong.type === 'declareKong'
        ? [kong.tiles[0] as TileId]
        : kong.type === 'addToPung'
          ? [kong.tile]
          : [];
    return {
      action: kong,
      why: [{ templateId: 'hk.hint.kong', tiles, ruleId: RULE_IDS.KONG_CONCEALED }],
    };
  }
  // The Hint never leaves anything to chance: ties go to the first candidate.
  const discard = planDiscard(state, seat, legal, rules, () => 0);
  if (!discard || discard.type !== 'discard') return null;
  const p = state.players[seat];
  const rest = p.concealed.filter((t) => t !== discard.tile);
  const o = outlookFor(state, seat, rules, rest);
  return {
    action: discard,
    why: [
      {
        templateId: 'hk.hint.discard',
        tiles: [discard.tile],
        params: { minimum, routes: routeText(o.routes) || 'any pattern you can still make' },
        ruleId: routeRuleId(o.routes, rules),
      },
    ],
  };
}
