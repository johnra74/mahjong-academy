import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Question } from '@/learning/content/types';
import { mistakesToReview } from '@/learning/engine/progression';
import { HintButton } from '@/ui/components/HintButton';
import { KnowledgeCheck } from '@/ui/features/lesson-viewer/KnowledgeCheck';
import { lessonRules } from '@/learning/engine/lessonRules';
import { useProgress } from '@/ui/state/contexts';
import { reviewableMistakes } from './reviewable';
import type { Mistake } from './reviewable';

/**
 * /progress/review — replays every question the learner got wrong, with its explanations (US7
 * scenario 2). A correct answer takes the question off the list; it never changes a best score.
 */
export function ReviewMistakesPage() {
  const { progress, curriculum, resolveMistake } = useProgress();
  const navigate = useNavigate();
  const current = () => reviewableMistakes(mistakesToReview(progress), curriculum);
  // The list is fixed for one round, so answering does not reshuffle the questions under the learner.
  const [round, setRound] = useState<{ n: number; items: Mistake[] }>(() => ({
    n: 0,
    items: current(),
  }));
  const [question, setQuestion] = useState<Question | null>(round.items[0]?.question ?? null);
  const remaining = current().length;

  const byQuestion = new Map(round.items.map((m) => [m.question.id, m]));

  if (round.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl text-jade-800">Review your mistakes</h1>
        <p className="mt-4 text-lg">
          There is nothing to review. Questions you answer wrongly in a knowledge check appear here,
          so you can try them again.
        </p>
        <Link
          to="/progress"
          className="mt-4 inline-block rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
        >
          Back to your progress
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">Review your mistakes</h1>
      <p className="mt-2 text-ink-700">
        Each question is one you answered wrongly before. Get it right and it comes off your list.
        This practice does not change your lesson scores.
      </p>
      <div className="mt-4 rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <KnowledgeCheck
          key={round.n}
          mode="review"
          title="Mistakes review"
          questions={round.items.map((m) => m.question)}
          rulesOf={(q) => lessonRules(byQuestion.get(q.id)?.lesson)}
          contextOf={(q) => {
            const m = byQuestion.get(q.id);
            return m ? `From the lesson “${m.lesson.title}”` : undefined;
          }}
          onAnswer={(id, correct) => {
            const m = byQuestion.get(id);
            if (correct && m) resolveMistake(m.lesson.id, id);
          }}
          onQuestionChange={setQuestion}
          onFinish={() => undefined}
          continueLabel="Back to your progress"
          onContinue={() => void navigate('/progress')}
          {...(remaining > 0 && {
            reviewLabel: `Review the rest (${remaining})`,
            onReview: () => {
              const items = current();
              setRound((r) => ({ n: r.n + 1, items }));
              setQuestion(items[0]?.question ?? null);
            },
          })}
        />
        {question && question.hints.length > 0 && (
          <div className="mt-4 border-t border-ivory-200 pt-4">
            <HintButton key={`${round.n}-${question.id}`} hints={question.hints} />
          </div>
        )}
      </div>
    </div>
  );
}
