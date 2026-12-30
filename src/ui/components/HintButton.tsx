import { useState } from 'react';

/** Reveals the next hint each time it is pressed, without resetting the exercise (FR-018). */
export function HintButton({
  hints,
  onHint,
}: {
  hints: string[];
  onHint?: (index: number) => void;
}) {
  const [shown, setShown] = useState(0);
  const more = shown < hints.length;
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={!more}
        onClick={() => {
          setShown((s) => s + 1);
          onHint?.(shown);
        }}
        className="rounded-md border border-gold-500 bg-gold-100 px-3 py-1.5 text-sm font-semibold text-gold-700 hover:bg-ivory-200 disabled:opacity-60"
      >
        <span aria-hidden="true">💡 </span>
        {shown === 0 ? 'Show a hint' : more ? 'Show another hint' : 'No more hints'}
      </button>
      {shown > 0 && (
        <ul aria-live="polite" className="space-y-1 text-sm text-ink-900">
          {hints.slice(0, shown).map((h, i) => (
            <li key={i} className="rounded-md bg-ivory-100 px-3 py-2">
              <span className="font-semibold">Hint {i + 1}: </span>
              {h}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
