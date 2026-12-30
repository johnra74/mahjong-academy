/**
 * The computeScore grader (US5, FR-041). The engine scores the hand; the learner's numbers are
 * compared step by step, and the feedback stops at the first wrong one.
 */
import type { TileId } from '@/domain/tiles';
import type { Explanation } from '@/coach/explanation';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { HK_RULES, RULE_IDS } from '@/engine/rules/ruleIds';
import { SEATS } from '@/domain/tiles';
import type { Meld, RuleId, RuleSet, ScoreBreakdown, Settlement } from '@/engine/rules/types';
import type { Seat } from '@/domain/tiles';
import type { ScoredHand, ScoreStep } from '../content/types';
import { registerAnswerKey } from './answerKey';
import { registerGrader } from './grade';
import { DEFAULT_LESSON_RULES } from './lessonRules';
import { toMelds } from './lessonMelds';

export const SCORE_STEPS: readonly ScoreStep[] = ['basePoints', 'totalDoubles', 'finalScore'];
/** Hong Kong: the faan, the base payment, and what the player who gave the tile up pays. */
export const FAAN_STEPS: readonly ScoreStep[] = ['faan', 'finalScore', 'shooterPays'];

/** The steps asked by default under a rule set. */
export const stepsFor = (rules: RuleSet): readonly ScoreStep[] =>
  rules.scoringUnit === 'faan' ? FAAN_STEPS : SCORE_STEPS;

/** Scores a lesson's winning hand with the engine. Throws if the hand is not complete. */
export function scoreLessonHand(
  item: ScoredHand,
  rules: RuleSet = DEFAULT_LESSON_RULES,
): ScoreBreakdown {
  const kongs: Meld[] = (item.concealedKongs ?? []).map((k) => ({
    type: 'kong',
    tiles: [k, k, k, k] as unknown as TileId[],
    concealed: true,
    kongKind: 'concealed',
  }));
  const melds = [...toMelds(item.exposed), ...kongs];
  const analysis = analyzeHand({ concealed: item.hand, melds }, rules);
  if (!analysis.complete)
    throw new Error(`computeScore: the hand [${item.hand.join(' ')}] is not complete`);
  if (!item.hand.includes(item.winningTile))
    throw new Error('computeScore: the winning tile is not in the hand');
  const ctx = {
    melds,
    bonus: (item.bonus ?? []) as unknown as TileId[],
    winningTile: item.winningTile as unknown as TileId,
    winBy: item.winBy,
    seat: item.seatWind,
    roundWind: item.roundWind,
    isDealer: item.seatWind === 'east',
    ...(item.flags ? { flags: item.flags } : {}),
  };
  // The best reading (FR-041); the first on a tie.
  return analysis.decompositions
    .map((decomposition) => rules.scoreHand({ ...ctx, decomposition }))
    .reduce((best, b) => (b.finalScore > best.finalScore ? b : best));
}

const STEP_NAME: Record<ScoreStep, string> = {
  basePoints: 'base points',
  totalDoubles: 'number of doubles',
  finalScore: 'final score',
  faan: 'number of faan',
  shooterPays: 'payment',
};
const FAAN_STEP_NAME: Partial<Record<ScoreStep, string>> = { finalScore: 'base payment' };

/** The seat that gave up the winning tile in a lesson hand: the winner's right-hand neighbour. */
export function shooterOf(item: ScoredHand): Seat {
  return SEATS[(SEATS.indexOf(item.seatWind) + 3) % 4] as Seat;
}

/** The value of one step for a lesson hand. */
export function stepValue(
  step: ScoreStep,
  s: ScoreBreakdown,
  item: ScoredHand,
  rules: RuleSet,
): number {
  if (step === 'faan') return s.faan ?? 0;
  if (step === 'shooterPays') {
    const shooter = shooterOf(item);
    const settled = rules.settle(
      {
        winner: item.seatWind,
        dealer: 'east',
        winBy: item.winBy,
        ...(item.winBy === 'selfDraw' ? {} : { from: shooter }),
        loserScores: {},
      },
      s,
    );
    return settled.payments.find((p) => p.from === shooter)?.amount ?? 0;
  }
  return s[step];
}

function faanWhy(step: ScoreStep, s: ScoreBreakdown, item: ScoredHand): string {
  const faan = s.faan ?? 0;
  switch (step) {
    case 'faan': {
      if (s.lines.some((l) => l.element.startsWith('limit:')))
        return `${s.lines[0]?.label ?? 'A limit hand'}: a limit hand is worth the limit, 10 faan.`;
      const sum = s.lines.map((l) => `${l.label} ${l.faan ?? 0}`).join(', ');
      return s.limitApplied
        ? `Add up the faan: ${sum}. That is ${s.totalFaan ?? faan}, over the limit, so it counts as 10.`
        : `Add up the faan: ${sum}.`;
    }
    case 'finalScore':
      return `${faan} faan pays a base of ${s.finalScore} on the payment table.`;
    default:
      return item.winBy === 'selfDraw'
        ? `After a self-drawn win every player pays double the base: 2 × ${s.finalScore}.`
        : `The player who gave up the winning tile pays double the base: 2 × ${s.finalScore}.`;
  }
}

function stepRule(step: ScoreStep, item: ScoredHand, rules: RuleSet): RuleId {
  if (rules.scoringUnit !== 'faan') return RULE_IDS.SCORE_CALCULATION;
  if (step === 'faan') return HK_RULES.FAAN_COUNTING;
  if (step === 'finalScore') return HK_RULES.FAAN_TABLE;
  return item.winBy === 'selfDraw'
    ? HK_RULES.PAY_SELF_DRAW
    : item.winBy === 'robbingKong'
      ? HK_RULES.PAY_ROBBING_KONG
      : HK_RULES.PAY_DISCARD;
}

function lineText(s: ScoreBreakdown): string {
  return s.lines
    .map((l) =>
      l.points !== undefined
        ? `${l.label} ${l.points}`
        : l.doubles !== undefined
          ? `${l.label} ×${2 ** l.doubles}`
          : l.label,
    )
    .join('; ');
}

function why(step: ScoreStep, s: ScoreBreakdown): string {
  if (step === 'faan' || step === 'shooterPays') return '';
  if (s.lines.some((l) => l.element.startsWith('limit:')))
    return `${s.lines[0]?.label ?? 'A limit hand'}: it scores the limit, 1,000.`;
  switch (step) {
    case 'basePoints':
      return `Add up the points: ${s.lines
        .filter((l) => l.points !== undefined && l.points > 0)
        .map((l) => `${l.label} ${l.points}`)
        .join(', ')}.`;
    case 'totalDoubles': {
      const d = s.lines.filter((l) => l.doubles);
      return d.length
        ? `Count the doubles: ${d.map((l) => `${l.label} (${l.doubles})`).join(', ')}.`
        : 'This hand has no doubles.';
    }
    case 'finalScore':
      return s.limitApplied
        ? `${s.basePoints} × 2^${s.totalDoubles} = ${s.rawScore}, which is over the limit, so it scores 1,000.`
        : `${s.basePoints} × 2^${s.totalDoubles} = ${s.finalScore}.`;
  }
}

registerGrader('computeScore', (item, answer, rules) => {
  const s = scoreLessonHand(item, rules);
  const faan = rules.scoringUnit === 'faan';
  const asked = item.ask ?? stepsFor(rules);
  const firstWrong = asked.find((step) => answer[step] !== stepValue(step, s, item, rules));
  const feedback: Explanation[] = [];
  if (firstWrong) {
    feedback.push({
      templateId: 'score.wrong',
      params: {
        step: (faan && FAAN_STEP_NAME[firstWrong]) || STEP_NAME[firstWrong],
        given: String(answer[firstWrong] ?? 'nothing'),
        expected: stepValue(firstWrong, s, item, rules),
        why: faan ? faanWhy(firstWrong, s, item) : why(firstWrong, s),
      },
      ruleId: stepRule(firstWrong, item, rules),
    });
  } else if (faan) {
    feedback.push({
      templateId: 'score.faanCorrect',
      params: { faan: s.faan ?? 0, base: s.finalScore, lines: faanLineText(s) },
      ruleId: HK_RULES.FAAN_COUNTING,
    });
  } else {
    feedback.push({
      templateId: 'score.correct',
      params: { score: s.finalScore, lines: lineText(s) },
      ruleId: RULE_IDS.SCORE_CALCULATION,
    });
  }
  return { correct: !firstWrong, feedback, revealed: s };
});

function faanLineText(s: ScoreBreakdown): string {
  return s.lines.map((l) => `${l.label} ${l.faan ?? 0}`).join('; ');
}

registerAnswerKey('computeScore', (item, rules) => {
  const s = scoreLessonHand(item, rules);
  return Object.fromEntries(
    (item.ask ?? stepsFor(rules)).map((step) => [step, stepValue(step, s, item, rules)]),
  );
});

/** The kind of the first tile, for labels. */

/** The settlement of a lesson's hand, given each loser's own score. */
export function settleLessonHand(
  item: ScoredHand,
  losers: Partial<Record<Seat, number>>,
  rules: RuleSet = DEFAULT_LESSON_RULES,
): Settlement {
  return rules.settle(
    {
      winner: item.seatWind,
      dealer: 'east',
      winBy: item.winBy,
      // Only a faan rule set charges the player who gave up the tile (Chinese Classical is frozen).
      ...(item.winBy !== 'selfDraw' && rules.scoringUnit === 'faan'
        ? { from: shooterOf(item) }
        : {}),
      loserScores: losers,
    },
    scoreLessonHand(item, rules),
  );
}
