import { useRef, useState } from 'react';
import { renderExplanation } from '@/coach/templates/en';
import type { Explanation } from '@/coach/explanation';
import type { Attempt, Question } from '@/learning/content/types';
import { PASS_THRESHOLD } from '@/learning/engine/progression';
import { ExerciseView } from '@/ui/features/exercises/registry';
import type { ReactNode } from 'react';
import type { RuleSet } from '@/engine/rules/types';
import { LessonRulesContext } from '@/ui/state/contexts';
import { MarkupText } from './MarkupText';

interface Answered {
  questionId: string;
  correct: boolean;
  feedback: Explanation[];
}

/**
 * Runs questions one at a time with immediate feedback, then a summary with the score and the
 * questions answered wrongly (FR-017, FR-019). Used for lesson checks and module test-outs, and in
 * `review` mode for the mistakes review (US7): there is no pass mark, and `onAnswer` reports each
 * answer as it is given.
 */
export function KnowledgeCheck({
  questions,
  title = 'Knowledge check',
  onFinish,
  onContinue,
  onReview,
  onQuestionChange,
  continueLabel = 'Continue',
  mode = 'check',
  onAnswer,
  contextOf,
  rulesOf,
  reviewLabel = 'Review lesson',
}: {
  questions: Question[];
  title?: string;
  onFinish: (attempt: Attempt) => void;
  onContinue?: () => void;
  onReview?: () => void;
  onQuestionChange?: (q: Question | null) => void;
  continueLabel?: string;
  mode?: 'check' | 'review';
  onAnswer?: (questionId: string, correct: boolean) => void;
  /** A line shown above each question, such as the lesson it comes from. */
  contextOf?: (q: Question) => string | undefined;
  /** The rule set a question is graded by, when they differ (mistakes review). */
  rulesOf?: (q: Question) => RuleSet;
  reviewLabel?: string;
}) {
  const review = mode === 'review';
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [done, setDone] = useState(false);
  const startedAt = useRef(new Date().toISOString());
  const q = questions[index];
  const current = answers.find((a) => a.questionId === q?.id);

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      onQuestionChange?.(questions[index + 1] ?? null);
      return;
    }
    const correct = answers.filter((a) => a.correct).length;
    onFinish({
      startedAt: startedAt.current,
      finishedAt: new Date().toISOString(),
      score: correct / questions.length,
      answers: answers.map(({ questionId, correct: c }) => ({ questionId, correct: c })),
    });
    setDone(true);
    onQuestionChange?.(null);
  };

  const retry = () => {
    setRound((r) => r + 1);
    setIndex(0);
    setAnswers([]);
    setDone(false);
    startedAt.current = new Date().toISOString();
    onQuestionChange?.(questions[0] ?? null);
  };

  if (done) {
    const correct = answers.filter((a) => a.correct).length;
    const passed = correct / questions.length >= PASS_THRESHOLD;
    const wrong = answers.filter((a) => !a.correct);
    return (
      <section aria-labelledby="check-summary" className="space-y-4">
        <h2 id="check-summary" className="font-display text-2xl text-jade-800">
          {review ? 'Review finished' : passed ? 'Well done!' : 'Nearly there'}
        </h2>
        <p className="text-lg">
          You answered{' '}
          <strong>
            {correct} of {questions.length}
          </strong>{' '}
          correctly.{' '}
          {review
            ? correct > 0
              ? 'The ones you got right are off your review list. Your best scores do not change.'
              : 'Read the explanations below: you can review these questions again at any time.'
            : passed
              ? 'You have passed this check.'
              : `You need ${Math.ceil(PASS_THRESHOLD * questions.length)} to pass. Review the explanations below and try again: there is no limit on attempts.`}
        </p>
        {wrong.length > 0 && (
          <div>
            <h3 className="font-semibold text-ink-900">Questions to review</h3>
            <ul className="mt-2 space-y-2">
              {wrong.map((a) => {
                const item = questions.find((x) => x.id === a.questionId);
                return (
                  <li
                    key={a.questionId}
                    className="rounded-md border border-cinnabar-600/40 bg-cinnabar-50 p-3"
                  >
                    <p className="font-semibold">{item && <MarkupText text={item.prompt} />}</p>
                    <p className="mt-1 text-ink-900">
                      {a.feedback.map(renderExplanation).join(' ')}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {(passed || review) && onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white hover:bg-jade-800"
            >
              {continueLabel}
            </button>
          )}
          {!review && (
            <button
              type="button"
              onClick={retry}
              className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800 hover:bg-jade-50"
            >
              Try again
            </button>
          )}
          {onReview && (
            <button
              type="button"
              onClick={onReview}
              className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800 hover:bg-jade-50"
            >
              {reviewLabel}
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!q) return null;
  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-jade-800">{title}</h2>
        <span className="text-sm text-ink-700">
          Question {index + 1} of {questions.length}
        </span>
      </div>
      {contextOf?.(q) && <p className="text-sm text-ink-700">{contextOf(q)}</p>}
      <MaybeRules rules={rulesOf?.(q)}>
        <ExerciseView
          key={`${round}-${q.id}`}
          item={q}
          mode="check"
          onAnswer={(o) => {
            if (answers.some((a) => a.questionId === q.id)) return;
            setAnswers((prev) =>
              prev.some((a) => a.questionId === q.id)
                ? prev
                : [...prev, { questionId: q.id, ...o }],
            );
            onAnswer?.(q.id, o.correct);
          }}
        />
      </MaybeRules>
      {current && (
        <button
          type="button"
          onClick={next}
          className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white hover:bg-jade-800"
        >
          {index + 1 < questions.length ? 'Next question' : 'See my results'}
        </button>
      )}
    </section>
  );
}

function MaybeRules({ rules, children }: { rules: RuleSet | undefined; children: ReactNode }) {
  return rules ? (
    <LessonRulesContext.Provider value={rules}>{children}</LessonRulesContext.Provider>
  ) : (
    children
  );
}
