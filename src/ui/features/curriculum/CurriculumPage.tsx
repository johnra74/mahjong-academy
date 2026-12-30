import { Link, useLocation } from 'react-router';
import type { Module } from '@/learning/content/types';
import { lessonStatus, missingRequirements, requirementsText } from '@/learning/engine/progression';
import { isCoreModule, moduleLabel } from './moduleLabel';
import { ProgressBadge } from '@/ui/components/ProgressBadge';
import { useProgress } from '@/ui/state/contexts';

/**
 * /learn — the eight modules in order, lesson statuses and test-out entry points (FR-012, FR-020),
 * then the modules of other rule sets with their lock status (FR-HK-013).
 */
export function CurriculumPage() {
  const { curriculum } = useProgress();
  const notice = (useLocation().state as { notice?: string } | null)?.notice;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">Learn Mahjong</h1>
      <p className="mt-2 text-ink-700">
        Eight modules take you from your first look at the tiles to scoring a winning hand. Each
        lesson unlocks the next. You can always go back to a lesson you have finished.
      </p>
      {notice && (
        <p role="status" className="mt-4 rounded-md border border-gold-500 bg-gold-100 px-4 py-3">
          <span aria-hidden="true">🔒 </span>
          {notice}
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-4 text-sm">
        <Link to="/tiles" className="font-semibold text-jade-700 underline">
          See all 144 tiles
        </Link>
        <Link to="/glossary" className="font-semibold text-jade-700 underline">
          Glossary
        </Link>
        <Link to="/rules" className="font-semibold text-jade-700 underline">
          Rules Reference
        </Link>
      </p>
      <ol className="mt-6 space-y-4">
        {curriculum.modules.filter(isCoreModule).map((m) => (
          <ModuleCard key={m.id} m={m} />
        ))}
      </ol>
      {curriculum.modules.some((m) => !isCoreModule(m)) && (
        <section aria-labelledby="other-rule-sets" className="mt-10">
          <h2 id="other-rule-sets" className="font-display text-2xl text-jade-800">
            Other rule sets
          </h2>
          <p className="mt-1 text-ink-700">
            Once you know the basics, learn what another rule set does differently. These modules
            are extra: your progress in the eight modules above is not affected.
          </p>
          <ul className="mt-4 space-y-4">
            {curriculum.modules
              .filter((m) => !isCoreModule(m))
              .map((m) => (
                <ModuleCard key={m.id} m={m} />
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ModuleCard({ m }: { m: Module }) {
  const { progress, curriculum, unlockAll } = useProgress();
  const done = m.lessons.filter((l) => progress.lessons[l.id]?.status === 'completed').length;
  const testedOut = progress.modulesTestedOut.includes(m.id);
  // A module of another rule set opens once its required modules are done (FR-HK-013).
  const locked = !unlockAll && missingRequirements(progress, m, curriculum).length > 0;
  return (
    <li className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl text-jade-800">{moduleLabel(m)}</h2>
        {m.available ? (
          <span className="text-sm text-ink-700">
            {done} of {m.lessons.length} lessons completed{testedOut ? ' (tested out)' : ''}
          </span>
        ) : (
          <span className="rounded-full bg-gold-100 px-3 py-0.5 text-sm font-semibold text-gold-700">
            Coming soon
          </span>
        )}
      </div>
      <p className="mt-1 text-ink-700">{m.summary}</p>
      {locked && (
        <p className="mt-2 rounded-md bg-gold-100 px-3 py-2 text-sm">
          <span aria-hidden="true">🔒 </span>
          Finish Modules {requirementsText(m.requires ?? [])} to unlock, or test out of them.
        </p>
      )}
      {m.available && (
        <>
          <ol className="mt-3 space-y-1">
            {m.lessons.map((l) => {
              const status = lessonStatus(progress, l.id, curriculum, { unlockAll });
              return (
                <li key={l.id} className="flex items-center gap-3">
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
                  {progress.lessons[l.id]?.bestScore !== undefined && (
                    <span className="text-sm text-ink-700">
                      Best score {Math.round((progress.lessons[l.id]?.bestScore ?? 0) * 100)}%
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {!locked && done < m.lessons.length && m.testOut.questions.length > 0 && (
            <Link
              to={`/learn/${m.id}/test-out`}
              className="mt-3 inline-block text-sm font-semibold text-jade-700 underline"
            >
              Already know this? Test out of {isCoreModule(m) ? `Module ${m.order}` : m.title}
            </Link>
          )}
        </>
      )}
    </li>
  );
}
