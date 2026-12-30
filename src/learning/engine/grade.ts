/**
 * Grades exercise and question answers (contracts/learning-content.md). Answers are computed from
 * the tile domain or the rules engine wherever possible, never only from authored data (R14).
 * Kinds are filled in by the story that teaches them.
 */
import type { Seat, TileGroupKey, TileKindId } from '@/domain/tiles';
import { textExplanation } from '@/coach/explanation';
import type { Explanation } from '@/coach/explanation';
import type { RuleSet } from '@/engine/rules/types';
import type { Exercise, ExerciseKind, MultipleChoiceExercise, SetupStepId } from '../content/types';
import { DEFAULT_LESSON_RULES } from './lessonRules';

export interface GradeResult {
  correct: boolean;
  feedback: Explanation[];
  /** Extra information to show, for example waits the learner missed. */
  revealed?: unknown;
}

export type Answer =
  | { kind: 'multipleChoice'; optionId: string }
  | { kind: 'identifyCategory'; tile: TileKindId; group: TileGroupKey }
  | { kind: 'matchIdentical'; a: TileKindId; b: TileKindId }
  | { kind: 'sortIntoGroups'; tile: TileKindId; group: TileGroupKey }
  | { kind: 'buildMeld'; tiles: TileKindId[] }
  | {
      kind: 'isHandComplete';
      complete: boolean;
      /** 0 = the main hand, n = extra[n - 1]. */ index?: number;
    }
  | { kind: 'findWaits'; kinds: TileKindId[] }
  | { kind: 'setupStep'; position: number; choice: SetupStepId; seat?: Seat }
  | { kind: 'claimDecision'; claim: 'chow' | 'pung' | 'kong' | 'win' | 'pass' }
  | { kind: 'claimDecision'; winner: Seat }
  | { kind: 'chooseDiscard'; tile: TileKindId }
  | {
      kind: 'computeScore';
      basePoints?: number;
      totalDoubles?: number;
      finalScore?: number;
      faan?: number;
      shooterPays?: number;
    }
  | { kind: 'countFaan'; patterns: string[]; faan: number };

export class NotYetGradableError extends Error {
  constructor(kind: ExerciseKind) {
    super(`Exercises of kind "${kind}" are not gradable yet; their story adds the grader.`);
    this.name = 'NotYetGradableError';
  }
}

type Grader<K extends ExerciseKind> = (
  item: Extract<Exercise, { kind: K }>,
  answer: Extract<Answer, { kind: K }>,
  /** The lesson's rule set. */
  rules: RuleSet,
) => GradeResult;

const graders: { [K in ExerciseKind]?: Grader<K> } = {};

/** Registers the grader for a kind (called by grade modules for each story). */
export function registerGrader<K extends ExerciseKind>(kind: K, grader: Grader<K>): void {
  (graders as Record<string, unknown>)[kind] = grader;
}

export function isGradable(kind: ExerciseKind): boolean {
  return kind in graders;
}

/** Grades an answer under the lesson's rule set (Chinese Classical unless the lesson names one). */
export function grade(
  item: Exercise,
  answer: Answer,
  rules: RuleSet = DEFAULT_LESSON_RULES,
): GradeResult {
  if (item.kind !== answer.kind) {
    throw new Error(`Answer of kind "${answer.kind}" given for a "${item.kind}" exercise`);
  }
  const grader = graders[item.kind] as Grader<ExerciseKind> | undefined;
  if (!grader) throw new NotYetGradableError(item.kind);
  return grader(item, answer, rules);
}

// ── multipleChoice ─────────────────────────────────────────────────────────

function gradeMultipleChoice(
  item: MultipleChoiceExercise,
  answer: { optionId: string },
): GradeResult {
  const option = item.options.find((o) => o.id === answer.optionId);
  if (!option) throw new Error(`Unknown option "${answer.optionId}"`);
  return { correct: option.correct, feedback: [textExplanation(option.feedback)] };
}

registerGrader('multipleChoice', gradeMultipleChoice);
