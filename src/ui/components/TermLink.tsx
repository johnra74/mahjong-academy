import { useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { findTerm } from '@/learning/content/glossary';

const TIP_WIDTH = 256;
const MARGIN = 8;

/**
 * A glossary term in lesson text: a link to /glossary#id, with its definition shown on hover or
 * focus. The definition is always available to screen readers through aria-describedby. The
 * visible tooltip is fixed-positioned and clamped to the viewport so it never causes sideways
 * scrolling on narrow screens.
 */
export function TermLink({ id, label }: { id: string; label?: string | undefined }) {
  const term = findTerm(id);
  const tipId = useId();
  const anchor = useRef<HTMLAnchorElement>(null);
  const [pos, setPos] = useState<CSSProperties | null>(null);
  const text = label ?? term?.term ?? id;
  if (!term) return <span>{text}</span>;

  const show = () => {
    const r = anchor.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.min(TIP_WIDTH, window.innerWidth - 2 * MARGIN);
    const left = Math.max(MARGIN, Math.min(r.left, window.innerWidth - width - MARGIN));
    setPos({ position: 'fixed', left, top: r.top - 6, width, transform: 'translateY(-100%)' });
  };
  const hide = () => setPos(null);

  return (
    <>
      <Link
        ref={anchor}
        to={`/glossary#${id}`}
        aria-describedby={tipId}
        onFocus={show}
        onBlur={hide}
        onMouseEnter={show}
        onMouseLeave={hide}
        onKeyDown={(e) => e.key === 'Escape' && hide()}
        className="font-semibold text-jade-700 underline decoration-dotted underline-offset-4"
      >
        {text}
      </Link>
      <span
        id={tipId}
        role="tooltip"
        style={pos ?? undefined}
        className={
          pos
            ? 'pointer-events-none z-50 rounded-md bg-ink-900 px-3 py-2 text-sm font-normal text-ivory-50 shadow-lg'
            : 'sr-only'
        }
      >
        <strong>{term.term}</strong>
        {term.zh ? ` (${term.zh})` : ''}: {term.definition}
      </span>
    </>
  );
}
