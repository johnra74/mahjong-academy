/** What the coach points out at the table (FR-034). */
import { getKind, kindAtIndex, kindIndex, kindOf } from '@/domain/tiles';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import { legalActions } from '@/engine/game/legalActions';
import type { HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { RuleSet } from '@/engine/rules/types';
import type { Explanation } from './explanation';
import { belowMinimum, claimWarnings, turnMoments } from './faan';

const SUIT_NAME = { characters: 'Character', bamboo: 'Bamboo', dots: 'Dot' } as const;

/** The first three-in-a-row run of suit tiles in a hand, if any. */
export function chowShape(hand: readonly TileId[]): TileId[] | null {
  const byKind = new Map<TileKindId, TileId>();
  for (const t of hand) if (!byKind.has(kindOf(t))) byKind.set(kindOf(t), t);
  for (const [kind, tile] of [...byKind].sort((a, b) => kindIndex(a[0]) - kindIndex(b[0]))) {
    const k = getKind(kind);
    if (k.category !== 'suit' || k.rank > 7) continue;
    const next = [1, 2].map((d) => byKind.get(kindAtIndex(kindIndex(kind) + d)));
    if (next.every(Boolean)) return [tile, ...(next as TileId[])];
  }
  return null;
}

export function coachMoments(state: HandState, seat: Seat, rules: RuleSet): Explanation[] {
  // Cite the hand's own variant (FR-HK-007).
  const RULE_IDS = rules.ruleIds;
  if (state.phase === 'ended') return [];
  const p = state.players[seat];
  const legal = legalActions(state, seat, rules);
  const out: Explanation[] = [];
  const d = state.lastDiscard;
  // A rule set scored in faan adds the faan outlook and its warnings (FR-HK-011).
  const faan = rules.scoringUnit === 'faan';

  if (d && (state.phase === 'awaitingClaims' || state.phase === 'robbingWindow') && d.by !== seat) {
    const has = (claim: string) => legal.some((a) => a.type === 'claim' && a.claim === claim);
    const tiles = [d.tile];
    if (has('win')) {
      out.push(
        state.phase === 'robbingWindow'
          ? { templateId: 'coach.claim.robAvailable', tiles, ruleId: RULE_IDS.KONG_ROBBING }
          : {
              templateId: 'coach.win.available',
              tiles,
              params: { how: 'claim the discard' },
              ruleId: RULE_IDS.HAND_FOUR_SETS_PAIR,
            },
      );
    }
    if (has('kong'))
      out.push({ templateId: 'coach.claim.kongAvailable', tiles, ruleId: RULE_IDS.CLAIM_KONG_ANY });
    if (has('pung'))
      out.push({ templateId: 'coach.claim.pungAvailable', tiles, ruleId: RULE_IDS.CLAIM_PUNG_ANY });
    if (has('chow'))
      out.push({
        templateId: 'coach.claim.chowAvailable',
        tiles,
        ruleId: RULE_IDS.CLAIM_CHOW_FROM_LEFT,
      });
    if (faan) {
      const short = belowMinimum(state, seat, rules, legal);
      if (short) out.unshift(short);
      out.push(...claimWarnings(state, seat, rules, legal));
    }
    return out;
  }

  if (legal.some((a) => a.type === 'declareWin')) {
    return [
      {
        templateId: 'coach.win.available',
        params: { how: 'you drew the last tile you needed' },
        ruleId: RULE_IDS.HAND_FOUR_SETS_PAIR,
      },
    ];
  }

  if (faan) {
    const short = belowMinimum(state, seat, rules, legal);
    if (short) out.push(short);
    out.push(
      ...turnMoments(state, seat, rules, state.turn === seat && state.phase !== 'awaitingDraw'),
    );
  }
  // Ready: a hand of 3n+1 tiles one tile short of complete.
  if (!faan && p.concealed.length % 3 === 1) {
    const waits = analyzeHand({ concealed: p.concealed, melds: p.melds }, rules).waits;
    if (waits)
      out.push({ templateId: 'coach.hand.ready', tiles: waits.kinds, ruleId: RULE_IDS.HAND_WAITS });
  }
  const run = chowShape(p.concealed);
  if (run) {
    const k = getKind(kindOf(run[0] as TileId));
    if (k.category === 'suit')
      out.push({
        templateId: 'coach.hand.chowShape',
        tiles: run,
        params: { suit: SUIT_NAME[k.suit] },
        ruleId: RULE_IDS.MELD_CHOW,
      });
  }
  return out;
}
