import type { Explanation } from '@/coach/explanation';
import type { Exercise } from '@/learning/content/types';

export interface ExerciseOutcome {
  correct: boolean;
  feedback: Explanation[];
}

/**
 * Every renderer gets the item and reports answers. In "exercise" mode wrong answers can be
 * retried and the item is done once solved; in "check" mode the first answer is final.
 */
export interface ExerciseProps<E extends Exercise = Exercise> {
  item: E;
  mode: 'exercise' | 'check';
  onAnswer: (outcome: ExerciseOutcome) => void;
}
