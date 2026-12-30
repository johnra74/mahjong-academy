import { Link } from 'react-router';
import { lessonStatus } from '@/learning/engine/progression';
import { ProgressBadge } from '@/ui/components/ProgressBadge';
import { useProgress } from '@/ui/state/contexts';
import { isCoreModule } from '@/ui/features/curriculum/moduleLabel';

/** Modules and lessons with their status; the current lesson is marked (FR-051). */
export function CurriculumSidebar({
  currentLessonId,
  onNavigate,
}: {
  currentLessonId?: string;
  onNavigate?: () => void;
}) {
  const { progress, curriculum, unlockAll } = useProgress();
  return (
    <nav aria-label="Curriculum" className="space-y-4 text-sm">
      {curriculum.modules.map((m) => (
        <div key={m.id}>
          <p className="font-semibold text-jade-800">
            {isCoreModule(m) ? `${m.order}. ${m.title}` : `Other rule sets: ${m.title}`}
          </p>
          {!m.available ? (
            <p className="ml-3 text-ink-700">Coming soon</p>
          ) : (
            <ol className="mt-1 space-y-1">
              {m.lessons.map((l) => {
                const status = lessonStatus(progress, l.id, curriculum, { unlockAll });
                const current = l.id === currentLessonId;
                const body = (
                  <>
                    <ProgressBadge status={status} compact />
                    <span>{l.title}</span>
                  </>
                );
                return (
                  <li key={l.id}>
                    {status === 'locked' ? (
                      <span className="flex items-center gap-2 rounded px-2 py-1 text-ink-700">
                        {body}
                      </span>
                    ) : (
                      <Link
                        to={`/learn/${m.id}/${l.id}`}
                        onClick={onNavigate}
                        aria-current={current ? 'page' : undefined}
                        className={`flex items-center gap-2 rounded px-2 py-1 ${current ? 'bg-jade-100 font-semibold text-jade-900' : 'text-ink-900 hover:bg-ivory-200'}`}
                      >
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ))}
    </nav>
  );
}
