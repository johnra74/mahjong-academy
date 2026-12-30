import { LayoutGroup, MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import type { Demonstration as DemoData, TableDemoState } from '@/learning/content/types';
import { DemoStateView } from './DemoStateView';

const STEP_MS = 3500;

/**
 * Plays a demonstration step by step (FR-016): play, pause, back, forward and replay, with keyboard
 * shortcuts (Space play/pause, ← →, R replay). Captions are announced. Reduced motion: the
 * steps change without movement.
 */
export function Demonstration({
  demo,
  renderTable,
  onFinished,
}: {
  demo: DemoData;
  renderTable?: (t: TableDemoState) => ReactNode;
  onFinished?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = demo.steps.length - 1;
  const step = demo.steps[Math.min(index, last)];

  useEffect(() => {
    if (index === last) onFinished?.();
  }, [index, last, onFinished]);

  const isPlaying = playing && index < last;
  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setIndex((i) => Math.min(i + 1, last)), STEP_MS);
    return () => clearTimeout(t);
  }, [isPlaying, index, last]);

  if (!step) return null;
  const go = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else if (e.key === ' ') setPlaying(!isPlaying);
    else if (e.key === 'r' || e.key === 'R') go(0);
    else return;
    e.preventDefault();
  };

  const btn =
    'rounded-md border border-jade-700 px-3 py-1.5 text-sm font-semibold text-jade-800 hover:bg-jade-50 disabled:opacity-50';
  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Demonstration" className="space-y-3 rounded-xl bg-ivory-100 p-4">
        <LayoutGroup>
          <div className="min-h-32">
            <DemoStateView state={step.state} {...(renderTable ? { renderTable } : {})} />
          </div>
        </LayoutGroup>
        <p aria-live="polite" className="min-h-12 text-center text-lg text-ink-900">
          {step.caption}
        </p>
        <div
          role="toolbar"
          aria-label="Demonstration controls"
          onKeyDown={onKey}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            className={btn}
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            <span aria-hidden="true">◀ </span>Back
          </button>
          {index === last ? (
            <button type="button" className={btn} onClick={() => go(0)}>
              <span aria-hidden="true">↺ </span>Replay
            </button>
          ) : (
            <button
              type="button"
              className={btn}
              onClick={() => setPlaying(!isPlaying)}
              aria-pressed={isPlaying}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
          <button
            type="button"
            className={btn}
            onClick={() => go(index + 1)}
            disabled={index === last}
          >
            Next<span aria-hidden="true"> ▶</span>
          </button>
          <span className="text-sm text-ink-700">
            Step {index + 1} of {demo.steps.length}
          </span>
        </div>
        <p className="text-center text-xs text-ink-700">
          Keys (on the controls): Space play or pause, ← → step, R replay
        </p>
      </section>
    </MotionConfig>
  );
}
