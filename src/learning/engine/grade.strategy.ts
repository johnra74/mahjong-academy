/**
 * Graders for beginner strategy (US6): chooseDiscard, and claimDecision exercises marked
 * `strategic`. Answers come from the coach (rankDiscards, hint), the same analysis that drives
 * the practice table's hints, so lessons and practice never disagree.
 */
import { getKind, kindIndex, kindOf } from '@/domain/tiles';
import { patternName } from './grade.faan';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import type { Explanation } from '@/coach/explanation';
import { hint } from '@/coach/hint';
import { bestDiscards, compareDiscards, rankDiscards } from '@/coach/rankDiscards';
import type { RankedDiscard } from '@/coach/rankDiscards';
import type { ClaimType, HandState } from '@/engine/game/types';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import type { Meld } from '@/engine/rules/types';
import { validateMeld } from '@/engine/rules/validateMeld';

import { renderExplanation } from '@/coach/templates/en';
import type { ChooseDiscardExercise } from '../content/types';
import { registerAnswerKey } from './answerKey';
import { registerGrader } from './grade';
import { DEFAULT_LESSON_RULES } from './lessonRules';

import { faanOutlook } from '@/engine/ai/faanPlan';
import type { FaanOutlook } from '@/engine/ai/faanPlan';
import type { RuleSet } from '@/engine/rules/types';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type { GradeResult } from './grade';

/** Strategic claims belong to Chinese Classical lessons (Module 7). */
const rules = DEFAULT_LESSON_RULES;

// ── chooseDiscard ──────────────────────────────────────────────────────────

function exposedMelds(groups: readonly TileKindId[][]): Meld[] {
  return groups.map((g) => {
    const r = validateMeld(g);
    if (!r.ok) throw new Error(`Exposed group [${g.join(', ')}] is not a valid set`);
    // Only the kinds matter to the ranking, so kind ids stand in for physical tiles.
    return { type: r.value.type, tiles: g as unknown as TileId[], concealed: false };
  });
}

/** The coach's ranking of every tile in the exercise's hand, best discard first. */
export function rankExercise(item: ChooseDiscardExercise): RankedDiscard[] {
  const size = item.hand.length + 3 * (item.exposed?.length ?? 0);
  if (size !== 14)
    throw new Error(`A discard hand needs 14 tiles counting exposed sets, not ${size}`);
  return rankDiscards(
    { concealed: item.hand, melds: exposedMelds(item.exposed ?? []) },
    { discards: item.discards ?? [], exposed: item.opponentSets ?? [] },
  );
}

/** The faan outlook after discarding one tile of `kind` (Hong Kong lessons). */
export function outlookAfter(
  item: ChooseDiscardExercise,
  kind: TileKindId,
  r: RuleSet,
): FaanOutlook {
  const rest = [...item.hand];
  rest.splice(rest.indexOf(kind), 1);
  return faanOutlook(
    {
      concealed: rest,
      melds: exposedMelds(item.exposed ?? []),
      bonus: item.bonus ?? [],
      roundWind: item.roundWind ?? 'east',
      visible: [...(item.discards ?? []), ...(item.opponentSets ?? []).flat()],
    },
    item.seatWind ?? 'east',
    r,
  );
}

/**
 * Under a rule set with a minimum, only discards that keep a way to the minimum are candidates
 * (when any does); among them the coach's ranking decides.
 */
function candidates(
  item: ChooseDiscardExercise,
  ranked: RankedDiscard[],
  r: RuleSet,
): RankedDiscard[] {
  if (r.minimumToWin === 0) return ranked;
  const keep = ranked.filter(
    (d) => outlookAfter(item, kindOf(d.tile), r).bestReachable >= r.minimumToWin,
  );
  return keep.length > 0 ? keep : ranked;
}

/** The kinds that are equally good discards, in tile order. */
export function bestDiscardKinds(
  item: ChooseDiscardExercise,
  r: RuleSet = DEFAULT_LESSON_RULES,
): TileKindId[] {
  const kinds = new Set(
    bestDiscards(candidates(item, rankExercise(item), r)).map((d) => kindOf(d.tile)),
  );
  return [...kinds].sort((a, b) => kindIndex(a) - kindIndex(b));
}

registerGrader('chooseDiscard', (item, answer, r): GradeResult => {
  if (r.minimumToWin > 0) return gradeFaanDiscard(item, answer.tile, r);
  const ranked = rankExercise(item);
  const chosen = ranked.find((r) => kindOf(r.tile) === answer.tile);
  if (!chosen) throw new Error(`${answer.tile} is not in the hand`);
  const best = bestDiscardKinds(item);
  const top = ranked[0] as RankedDiscard;
  if (best.includes(answer.tile)) {
    // Compare with the next tile that really is worth more than this one.
    const next = ranked.find((r) => r.usefulness > chosen.usefulness);
    const why = renderExplanation(
      next
        ? compareDiscards(chosen, next)
        : {
            templateId: 'coach.discard.only',
            tiles: [answer.tile],
            params: { why: renderExplanation(chosen.why) },
          },
    );
    return {
      correct: true,
      feedback: [{ templateId: 'discard.correct', params: { why }, ruleId: RULE_IDS.TURN_DISCARD }],
      revealed: { best },
    };
  }
  return {
    correct: false,
    feedback: [
      {
        templateId: 'discard.wrong',
        tiles: [answer.tile],
        params: { why: renderExplanation(compareDiscards(top, chosen)) },
        ruleId: RULE_IDS.TURN_DISCARD,
      },
    ],
    revealed: { best },
  };
});

/** A discard judged by whether it keeps a way to the minimum faan, then by the coach's ranking. */
function gradeFaanDiscard(item: ChooseDiscardExercise, tile: TileKindId, r: RuleSet): GradeResult {
  const ranked = rankExercise(item);
  if (!ranked.some((d) => kindOf(d.tile) === tile)) throw new Error(`${tile} is not in the hand`);
  const best = bestDiscardKinds(item, r);
  const after = outlookAfter(item, tile, r);
  const routes = routeNames(after);
  if (best.includes(tile))
    return {
      correct: true,
      feedback: [
        {
          templateId: 'discard.faanKeeps',
          tiles: [tile],
          params: { minimum: r.minimumToWin, routes, faan: after.bestReachable },
          ruleId: HK_RULES.WIN_MINIMUM_FAAN,
        },
      ],
      revealed: { best },
    };
  const lost = after.bestReachable < r.minimumToWin;
  return {
    correct: false,
    feedback: [
      lost
        ? {
            templateId: 'discard.faanLoses',
            tiles: [tile],
            params: { minimum: r.minimumToWin },
            ruleId: HK_RULES.WIN_MINIMUM_FAAN,
          }
        : {
            templateId: 'discard.faanWorse',
            tiles: [tile],
            params: { better: best.map((k) => describeKind(k)).join(' or ') },
            ruleId: HK_RULES.WIN_MINIMUM_FAAN,
          },
    ],
    revealed: { best },
  };
}

const describeKind = (k: TileKindId) => getKind(k).nameEn;

function routeNames(o: FaanOutlook): string {
  const names = [...new Set(o.routes.map((x) => x.patternId))].map((id) =>
    id === 'honourPung' ? 'a Pung of Dragons or of your winds' : patternName(id),
  );
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`;
}

registerAnswerKey('chooseDiscard', (item, r) => bestDiscardKinds(item, r));

// ── Strategic claims ───────────────────────────────────────────────────────

const DOING: Record<ClaimType | 'pass', string> = {
  chow: 'Claiming it for a Chow',
  pung: 'Claiming it for a Pung',
  kong: 'Claiming it for a Kong',
  win: 'Claiming it to win',
  pass: 'Passing',
};

/** What the coach would do at this claim decision: one claim type, or pass. */
export function strategicChoice(
  state: HandState,
  seat: Seat,
): {
  choice: ClaimType | 'pass';
  why: Explanation[];
} {
  const h = hint(state, seat, rules);
  const a = h?.action;
  return { choice: a?.type === 'claim' ? a.claim : 'pass', why: h?.why ?? [] };
}

/** Kong and Pung of the same discard are equally good answers, as in the rules-only grader. */
function same(a: ClaimType | 'pass', b: ClaimType | 'pass'): boolean {
  const pk = (c: string) => c === 'pung' || c === 'kong';
  return a === b || (pk(a) && pk(b));
}

/**
 * Grades an allowed decision on strategy. The caller has already ruled out illegal claims, which
 * keep their rules feedback.
 */
export function gradeStrategicClaim(
  state: HandState,
  seat: Seat,
  claim: ClaimType | 'pass',
): GradeResult {
  const { choice, why } = strategicChoice(state, seat);
  const correct = same(claim, choice);
  const lead: Explanation = correct
    ? { templateId: 'claim.strategy.right' }
    : { templateId: 'claim.strategy.wrong', params: { chosen: DOING[claim] } };
  return { correct, feedback: [lead, ...why], revealed: { best: [choice] } };
}
