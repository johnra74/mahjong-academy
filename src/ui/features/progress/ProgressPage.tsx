import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { findLesson } from '@/learning/content/curriculum';
import {
  coreLessons,
  lessonStatus,
  mistakesToReview,
  nextStep,
} from '@/learning/engine/progression';
import { ProgressBadge } from '@/ui/components/ProgressBadge';
import { moduleLabel } from '@/ui/features/curriculum/moduleLabel';
import { useProgress } from '@/ui/state/contexts';
import { ResetProgressDialog } from './ResetProgressDialog';
import { reviewableMistakes } from './reviewable';

const percent = (n: number, of: number) => (of === 0 ? 0 : Math.round((n / of) * 100));

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2 w-full overflow-hidden rounded-full bg-ivory-200"
    >
      <div className="h-full rounded-full bg-jade-700" style={{ width: `${value}%` }} />
    </div>
  );
}

/**
 * /progress — overall and per-module completion, each lesson's status, best score and attempts,
 * where to continue, the mistakes review and the reset (FR-043, FR-045, FR-046, US7).
 */
export function ProgressPage() {
  const api = useProgress();
  const { progress, curriculum, unlockAll } = api;
  const notice = (useLocation().state as { notice?: string } | null)?.notice;
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const lessons = coreLessons(curriculum);
  const completed = lessons.filter((l) => progress.lessons[l.id]?.status === 'completed').length;
  const mistakes = reviewableMistakes(mistakesToReview(progress), curriculum).length;
  const next = nextStep(progress, curriculum);
  const nextLesson = typeof next === 'object' ? findLesson(next.lessonId, curriculum) : undefined;
  const overall = percent(completed, lessons.length);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">Your progress</h1>

      {(resetDone || notice) && (
        <p role="status" className="mt-4 rounded-md border border-jade-700 bg-jade-50 px-4 py-3">
          {resetDone
            ? 'Your progress has been reset. You can start again from the first lesson.'
            : notice}
        </p>
      )}

      <section aria-labelledby="overall" className="mt-6 rounded-xl bg-white p-5 shadow-sm">
        <h2 id="overall" className="font-display text-xl text-jade-800">
          Overall
        </h2>
        <p className="mt-2 text-lg">
          <strong>{overall}%</strong> complete: {completed} of {lessons.length} lessons.
        </p>
        <div className="mt-2">
          <Bar value={overall} label="Overall progress" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {nextLesson ? (
            <Link
              to={`/learn/${nextLesson.moduleId}/${nextLesson.id}`}
              className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white hover:bg-jade-800"
            >
              Continue: {nextLesson.title}
            </Link>
          ) : (
            <p className="rounded-md bg-jade-50 px-4 py-2">
              {next === 'curriculumComplete'
                ? 'You have finished every lesson. Well done!'
                : 'You have finished every lesson available so far.'}
            </p>
          )}
          {mistakes > 0 ? (
            <Link
              to="/progress/review"
              className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800 hover:bg-jade-50"
            >
              Review mistakes ({mistakes})
            </Link>
          ) : (
            <p className="px-1 py-2 text-ink-700">No mistakes to review.</p>
          )}
        </div>
      </section>

      <ol className="mt-6 space-y-4">
        {curriculum.modules.map((m) => {
          const done = m.lessons.filter(
            (l) => progress.lessons[l.id]?.status === 'completed',
          ).length;
          const testedOut = progress.modulesTestedOut.includes(m.id);
          const moduleTitle = moduleLabel(m);
          return (
            <li key={m.id}>
              <section aria-label={moduleTitle} className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl text-jade-800">{moduleTitle}</h2>
                  <span className="text-sm text-ink-700">
                    {m.available
                      ? `${done} of ${m.lessons.length} lessons completed${testedOut ? ' (tested out)' : ''}`
                      : 'Coming soon'}
                  </span>
                </div>
                {m.available && (
                  <>
                    <div className="mt-2">
                      <Bar
                        value={percent(done, m.lessons.length)}
                        label={`${moduleTitle} progress`}
                      />
                    </div>
                    <ol className="mt-3 divide-y divide-ivory-200">
                      {m.lessons.map((l) => {
                        const status = lessonStatus(progress, l.id, curriculum, { unlockAll });
                        const record = progress.lessons[l.id];
                        return (
                          <li
                            key={l.id}
                            className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2"
                          >
                            <ProgressBadge status={status} />
                            {status === 'locked' ? (
                              <span className="text-ink-700">{l.title}</span>
                            ) : (
                              <Link
                                to={`/learn/${m.id}/${l.id}`}
                                className="font-semibold text-jade-800 underline-offset-4 hover:underline"
                              >
                                {l.title}
                              </Link>
                            )}
                            <span className="ml-auto text-sm text-ink-700">
                              {record?.bestScore !== undefined
                                ? `Best score ${percent(record.bestScore, 1)}%`
                                : 'No score yet'}
                              {record && record.attempts > 0
                                ? `, ${record.attempts} ${record.attempts === 1 ? 'attempt' : 'attempts'}`
                                : ''}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </>
                )}
              </section>
            </li>
          );
        })}
      </ol>

      <section
        aria-labelledby="start-over"
        className="mt-8 rounded-xl border border-cinnabar-600/40 p-5"
      >
        <h2 id="start-over" className="font-display text-xl text-cinnabar-700">
          Start over
        </h2>
        <p className="mt-2 text-ink-700">
          Clear all your lesson progress on this device and begin again from the first lesson.
        </p>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-3 rounded-md border border-cinnabar-700 px-4 py-2 font-semibold text-cinnabar-700 hover:bg-cinnabar-50"
        >
          Reset progress
        </button>
      </section>

      <ResetProgressDialog
        open={confirming}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          api.reset();
          setConfirming(false);
          setResetDone(true);
        }}
      />
    </div>
  );
}
