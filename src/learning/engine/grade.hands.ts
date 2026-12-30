/**
 * Graders for set building and hand reading (US2): buildMeld, isHandComplete and findWaits.
 * Answers come from the rules engine (validateMeld, analyzeHand), never from authored data.
 */
import { getKind, kindOf } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import type { Explanation } from '@/coach/explanation';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type {
  DecomposedSet,
  Decomposition,
  HandAnalysis,
  MeldType,
  RuleId,
  RuleSet,
} from '@/engine/rules/types';
import { validateMeld } from '@/engine/rules/validateMeld';
import { DEFAULT_LESSON_RULES } from './lessonRules';
import { toMelds } from './lessonMelds';
import { scoreLessonHand } from './grade.score';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type { LessonHand } from '../content/types';

export { toMelds };
import { registerClaimVerifiers } from './answerKey';
import { registerGrader } from './grade';

export const MELD_NAME: Record<MeldType, string> = {
  pair: 'Pair',
  chow: 'Chow',
  pung: 'Pung',
  kong: 'Kong',
};

export const MELD_WHY: Record<MeldType, string> = {
  pair: 'two identical tiles.',
  chow: 'three numbers in a row of one suit.',
  pung: 'three identical tiles.',
  kong: 'four identical tiles.',
};

export function analyzeLessonHand(
  hand: readonly TileKindId[],
  exposed?: readonly TileKindId[][],
  rules: RuleSet = DEFAULT_LESSON_RULES,
): HandAnalysis {
  return analyzeHand({ concealed: hand, melds: toMelds(exposed ? [...exposed] : []) }, rules);
}

/** "a Chow of Four to Six of Bamboo", "a Pung of Red Dragon". */
export function describeSet(s: DecomposedSet): string {
  const first = getKind(kindOf(s.kinds[0] as TileKindId)).nameEn;
  if (s.type === 'chow') {
    const last = getKind(kindOf(s.kinds[2] as TileKindId)).nameEn;
    return `a Chow of ${first.split(' of ')[0] ?? first} to ${last}`;
  }
  return `a ${MELD_NAME[s.type]} of ${first}`;
}

export function describeSplit(d: Decomposition): string {
  if (d.kind === 'limitHand') return d.name;
  const parts = [...d.sets.map(describeSet), `${describeSet(d.pair)}`];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1] ?? ''}`;
}

function inTray(tray: readonly TileKindId[], chosen: readonly TileKindId[]): boolean {
  const left = [...tray];
  for (const t of chosen) {
    const i = left.indexOf(t);
    if (i === -1) return false;
    left.splice(i, 1);
  }
  return true;
}

registerGrader('buildMeld', (item, answer) => {
  if (!inTray(item.tray, answer.tiles)) throw new Error('Some chosen tiles are not in the tray');
  const r = validateMeld(answer.tiles);
  if (!r.ok) {
    const ruleId: RuleId = r.violation.ruleId;
    const e: Explanation = {
      templateId: `meld.invalid.${ruleId}`,
      tiles: [...answer.tiles],
      ruleId,
      params: { size: String(answer.tiles.length) },
    };
    return { correct: false, feedback: [e], revealed: { ruleId } };
  }
  const type = r.value.type;
  if (item.target !== 'any' && type !== item.target) {
    return {
      correct: false,
      feedback: [
        {
          templateId: 'meld.wrongType',
          params: {
            type: MELD_NAME[type],
            target: MELD_NAME[item.target],
            why: `A ${MELD_NAME[item.target]} is ${MELD_WHY[item.target]}`,
          },
        },
      ],
      revealed: { type },
    };
  }
  return {
    correct: true,
    feedback: [
      {
        templateId: 'meld.valid',
        tiles: [...answer.tiles],
        params: { type: MELD_NAME[type], why: MELD_WHY[type] },
      },
    ],
    revealed: { type },
  };
});

/** The hands of an isHandComplete exercise, in order. */
export function handsOf(item: LessonHand & { extra?: LessonHand[] }): LessonHand[] {
  return [
    {
      hand: item.hand,
      ...(item.exposed ? { exposed: item.exposed } : {}),
      ...(item.win ? { win: item.win } : {}),
    },
    ...(item.extra ?? []),
  ];
}

/**
 * Whether a lesson hand is a valid win under a rule set with a minimum: complete, and worth at
 * least the minimum. `faan` is the hand's worth when it is complete.
 */
export function judgeWin(h: LessonHand, rules: RuleSet): { valid: boolean; faan?: number } {
  if (!analyzeLessonHand(h.hand, h.exposed, rules).complete) return { valid: false };
  if (!h.win) throw new Error('A "valid win or not" hand needs `win`: how it was won');
  const s = scoreLessonHand(
    { hand: h.hand, ...(h.exposed ? { exposed: h.exposed } : {}), ...h.win },
    rules,
  );
  return { valid: s.meetsMinimum, faan: s.faan ?? 0 };
}

registerGrader('isHandComplete', (item, answer, rules) => {
  const h = handsOf(item)[answer.index ?? 0];
  if (!h) throw new Error(`No hand number ${answer.index ?? 0}`);
  const a = analyzeLessonHand(h.hand, h.exposed, rules);
  if (item.checkMinimum) {
    const j = judgeWin(h, rules);
    const correct = j.valid === answer.complete;
    const lead = correct ? 'Yes!' : 'Look again.';
    const first = a.decompositions[0];
    const minimum = rules.minimumToWin;
    return {
      correct,
      feedback: [
        !first
          ? { templateId: 'hand.notComplete', params: { lead } }
          : j.valid
            ? {
                templateId: 'hand.validWin',
                params: { lead, split: describeSplit(first), faan: j.faan ?? 0, minimum },
                ruleId: HK_RULES.WIN_MINIMUM_FAAN,
              }
            : {
                templateId: 'hand.belowMinimum',
                params: { lead, split: describeSplit(first), faan: j.faan ?? 0, minimum },
                ruleId: HK_RULES.WIN_MINIMUM_FAAN,
              },
      ],
      revealed: a.decompositions,
    };
  }
  const correct = a.complete === answer.complete;
  const lead = correct ? 'Yes!' : 'Look again.';
  const first = a.decompositions[0];
  return {
    correct,
    feedback: [
      a.complete && first
        ? { templateId: 'hand.isComplete', params: { lead, split: describeSplit(first) } }
        : { templateId: 'hand.notComplete', params: { lead } },
    ],
    revealed: a.decompositions,
  };
});

registerGrader('findWaits', (item, answer, rules) => {
  const a = analyzeLessonHand(item.hand, item.exposed, rules);
  if (!a.waits) throw new Error('This hand is not one tile short of complete');
  const waits = a.waits.kinds;
  const missed = waits.filter((k) => !answer.kinds.includes(k));
  const wrong = [...new Set(answer.kinds)].filter((k) => !waits.includes(k));
  const correct = missed.length === 0 && wrong.length === 0;
  const feedback: Explanation[] = [
    {
      templateId: 'hand.waits.result',
      tiles: waits,
      params: { lead: correct ? 'Well spotted!' : 'Not quite.', type: a.waits.type },
    },
  ];
  if (missed.length) feedback.push({ templateId: 'hand.waits.missed', tiles: missed });
  if (wrong.length) feedback.push({ templateId: 'hand.waits.wrong', tiles: wrong });
  return { correct, feedback, revealed: { waits, type: a.waits.type, missed, wrong } };
});

// Content claims (lint L-7) are checked with the same engine functions.
registerClaimVerifiers({
  meldType: (tiles) => {
    const r = validateMeld(tiles);
    return r.ok ? r.value.type : 'invalid';
  },
  complete: (tiles, rules) => analyzeLessonHand(tiles, [], rules).complete,
  waits: (tiles, rules) => analyzeLessonHand(tiles, [], rules).waits,
  validWin: (h, rules) => judgeWin(h, rules).valid,
});
