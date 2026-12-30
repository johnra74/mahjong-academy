/**
 * The countFaan grader (feature 002, contracts/learning-content-hk.md). The engine counts the
 * hand's faan under the lesson's rule set; the learner's patterns and total are compared with it.
 * Feedback names the first missed pattern (with its faan), else the first wrongly chosen one,
 * else the correct total.
 */
import type { Explanation } from '@/coach/explanation';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type { RuleSet, ScoreBreakdown } from '@/engine/rules/types';
import { patternById } from '@/engine/rulesets/hong-kong/patterns';
import type { CountFaanExercise } from '../content/types';
import { registerAnswerKey } from './answerKey';
import { registerGrader } from './grade';
import { scoreLessonHand } from './grade.score';

/** A pattern's English name, from its id. */
export function patternName(id: string): string {
  return patternById(id)?.name.en ?? id;
}

/** The patterns the engine finds, once each, in the order it lists them. */
export function patternsOf(s: ScoreBreakdown): string[] {
  return [...new Set(s.lines.map((l) => l.element))];
}

function faanOf(s: ScoreBreakdown, id: string): number {
  return s.lines.filter((l) => l.element === id).reduce((n, l) => n + (l.faan ?? 0), 0);
}

export function countFaanKey(item: CountFaanExercise, rules: RuleSet) {
  const s = scoreLessonHand(item, rules);
  const patterns = patternsOf(s);
  const missing = patterns.filter((p) => !item.choices.includes(p));
  if (missing.length)
    throw new Error(`countFaan: the choices leave out ${missing.join(', ')}, which the hand has`);
  return { patterns, faan: s.faan ?? 0 };
}

registerGrader('countFaan', (item, answer, rules) => {
  const s = scoreLessonHand(item, rules);
  const right = patternsOf(s);
  const chosen = new Set(answer.patterns);
  const missed = right.find((p) => !chosen.has(p));
  const wrong = answer.patterns.find((p) => !right.includes(p));
  const faan = s.faan ?? 0;
  const ruleOf = (id: string) => s.lines.find((l) => l.element === id)?.ruleId;
  let e: Explanation;
  if (missed !== undefined) {
    const ruleId = ruleOf(missed);
    e = {
      templateId: 'faan.missed',
      params: { pattern: patternName(missed), faan: faanOf(s, missed) },
      ...(ruleId ? { ruleId } : {}),
    };
  } else if (wrong !== undefined) {
    const ruleId = patternById(wrong)?.ruleId;
    e = {
      templateId: 'faan.wrongPattern',
      params: { pattern: patternName(wrong) },
      ...(ruleId ? { ruleId } : {}),
    };
  } else if (answer.faan !== faan) {
    const sum = s.lines.map((l) => l.faan ?? 0).join(' + ');
    e = {
      templateId: s.limitApplied ? 'faan.wrongTotalCapped' : 'faan.wrongTotal',
      params: { sum, total: s.totalFaan ?? faan, faan },
      ruleId: s.limitApplied ? HK_RULES.LIMIT : HK_RULES.FAAN_COUNTING,
    };
  } else {
    e = {
      templateId: 'faan.correct',
      params: { faan, patterns: right.map(patternName).join(', ') },
      ruleId: HK_RULES.FAAN_COUNTING,
    };
  }
  const correct = missed === undefined && wrong === undefined && answer.faan === faan;
  return { correct, feedback: [e], revealed: s };
});

registerAnswerKey('countFaan', countFaanKey);
