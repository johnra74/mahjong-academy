/**
 * The rule set lessons are graded by. Lessons outside the Hong Kong module are always Chinese
 * Classical, whatever the learner chose for Practice or Play (spec edge cases); the Hong Kong
 * module's lessons name their own rule set (tasks T052).
 */
import { getRuleSet } from '@/engine/rules/registry';
import type { RuleSet, RuleSetId } from '@/engine/rules/types';

export const DEFAULT_LESSON_RULES: RuleSet = getRuleSet('chinese-classical');

/** The rule set a lesson (or a module's test-out) is graded by. */
export function lessonRules(lesson: { ruleSet?: RuleSetId } | undefined): RuleSet {
  return lesson?.ruleSet ? getRuleSet(lesson.ruleSet) : DEFAULT_LESSON_RULES;
}
