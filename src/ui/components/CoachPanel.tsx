import { ruleHref } from './ruleHref';
import { Link } from 'react-router';
import type { Explanation } from '@/coach/explanation';
import { renderExplanation } from '@/coach/templates/en';

/**
 * The coach's messages (FR-034, FR-035) in a polite live region. Each one that comes from a rule
 * has "Why?" details linking to the Rules Reference.
 */
export function CoachPanel({ items, title = 'Coach' }: { items: Explanation[]; title?: string }) {
  return (
    <section
      aria-labelledby="coach-title"
      className="space-y-2 rounded-xl border border-jade-200 bg-jade-50 p-3"
    >
      <h2 id="coach-title" className="font-display text-lg font-semibold text-jade-800">
        <span aria-hidden="true">🀄 </span>
        {title}
      </h2>
      <ul aria-live="polite" className="space-y-2 text-sm text-ink-900">
        {items.length === 0 && <li className="text-ink-700">Nothing to point out right now.</li>}
        {items.map((e, i) => (
          <li key={`${e.templateId}-${i}`} className="rounded-md bg-ivory-50 px-3 py-2">
            <p>{renderExplanation(e)}</p>
            {e.ruleId && (
              <details className="mt-1">
                <summary className="cursor-pointer text-xs font-semibold text-jade-700">
                  Why?
                </summary>
                <p className="mt-1 text-xs">
                  This follows rule {e.ruleId}.{' '}
                  <Link to={ruleHref(e.ruleId)} className="underline">
                    Read the rule in the Rules Reference
                  </Link>
                </p>
              </details>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
