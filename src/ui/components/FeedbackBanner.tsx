import { ruleHref } from './ruleHref';
import { renderExplanation } from '@/coach/templates/en';
import type { Explanation } from '@/coach/explanation';

/** The result of an answer: icon, heading and explanation, in an encouraging tone (FR-017). */
export function FeedbackBanner({
  correct,
  feedback,
  successText,
}: {
  correct: boolean;
  feedback: Explanation[];
  successText?: string | undefined;
}) {
  const lines = feedback.map(renderExplanation).filter(Boolean);
  const rule = feedback.find((f) => f.ruleId)?.ruleId;
  if (correct && successText) lines.push(successText);
  return (
    <div
      role="status"
      className={`flex gap-3 rounded-lg border-2 px-4 py-3 ${
        correct ? 'border-jade-600 bg-jade-50' : 'border-cinnabar-600 bg-cinnabar-50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${
          correct ? 'bg-jade-700' : 'bg-cinnabar-600'
        }`}
      >
        {correct ? '✓' : '✕'}
      </span>
      <div>
        <p className={`font-semibold ${correct ? 'text-jade-800' : 'text-cinnabar-700'}`}>
          {correct ? 'Correct' : 'Not quite'}
        </p>
        {lines.map((l, i) => (
          <p key={i} className="text-ink-900">
            {l}
          </p>
        ))}
        {rule && (
          <p className="mt-1 text-sm">
            <a href={ruleHref(rule)} className="font-semibold text-jade-800 underline">
              Read the rule in the Rules Reference
            </a>
          </p>
        )}
        {!correct && (
          <p className="mt-1 text-sm text-ink-700">Mistakes are how we learn. Have another go.</p>
        )}
      </div>
    </div>
  );
}
