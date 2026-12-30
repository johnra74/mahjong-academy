import { Link } from 'react-router';
import type { Aside } from '@/learning/content/types';
import { HintButton } from '@/ui/components/HintButton';
import { MarkupText } from './MarkupText';

/** Tips for the lesson and hints for the current exercise or question (FR-018, FR-050). */
export function HelpPanel({
  hints,
  hintKey,
  asides = [],
}: {
  hints?: string[];
  hintKey?: string;
  asides?: Aside[];
}) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg text-jade-800">Help</h2>
      {hints && hints.length > 0 ? (
        <HintButton key={hintKey} hints={hints} />
      ) : (
        <p className="text-sm text-ink-700">Hints appear here during exercises and questions.</p>
      )}
      {asides.map((a, i) => (
        <div
          key={i}
          className={`rounded-md p-3 text-sm ${a.tag === 'variant-aside' ? 'bg-ivory-200' : 'bg-jade-50'}`}
        >
          <p className="font-semibold">
            {a.tag === 'variant-aside' ? 'Other styles of Mahjong' : 'Tip'}
          </p>
          <p>
            <MarkupText text={a.text} />
          </p>
          {a.links && a.links.length > 0 && (
            <ul className="mt-2 space-y-1">
              {a.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-semibold text-jade-700 underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <p className="text-sm">
        <Link to="/tiles" className="font-semibold text-jade-700 underline">
          Look up any tile in the tile gallery
        </Link>
      </p>
    </div>
  );
}
