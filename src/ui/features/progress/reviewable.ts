import { findLesson } from '@/learning/content/curriculum';
import type { Curriculum, Lesson, LessonId, Question, QuestionId } from '@/learning/content/types';

export interface Mistake {
  lesson: Lesson;
  question: Question;
}

/**
 * Turns the stored list of wrong answers into the questions to replay. A question that no longer
 * exists after a content update is skipped rather than shown broken.
 */
export function reviewableMistakes(
  mistakes: { lessonId: LessonId; questionId: QuestionId }[],
  curriculum: Curriculum,
): Mistake[] {
  return mistakes.flatMap(({ lessonId, questionId }) => {
    const lesson = findLesson(lessonId, curriculum);
    const question = lesson?.knowledgeCheck.questions.find((q) => q.id === questionId);
    return lesson && question ? [{ lesson, question }] : [];
  });
}
