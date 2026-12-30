import { lessonRules } from '@/learning/engine/lessonRules';
import { LessonRulesContext } from '@/ui/state/contexts';
import { isCoreModule } from './moduleLabel';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { findModule } from '@/learning/content/curriculum';
import { KnowledgeCheck } from '@/ui/features/lesson-viewer/KnowledgeCheck';
import { useProgress } from '@/ui/state/contexts';

/** /learn/:moduleId/test-out — pass with 80% to complete the whole module (FR-020). */
export function TestOutPage() {
  const { moduleId = '' } = useParams();
  const { curriculum, recordTestOut } = useProgress();
  const module = findModule(moduleId, curriculum);
  const [started, setStarted] = useState(false);
  if (!module?.available || module.testOut.questions.length === 0) {
    return <Navigate to="/learn" replace state={{ notice: 'That module is not available yet.' }} />;
  }
  return (
    // A module's questions are graded by its lessons' rule set (feature 002).
    <LessonRulesContext.Provider value={lessonRules(module.lessons[0])}>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl text-jade-800">
          Test out of {isCoreModule(module) ? `Module ${module.order}` : module.title}
        </h1>
        {!started ? (
          <div className="mt-4 space-y-4">
            <p>
              If you already know “{module.title}”, answer {module.testOut.questions.length}{' '}
              questions. Get at least 80% right and every lesson in this module is marked complete.
              If not, nothing changes and you can learn it lesson by lesson.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStarted(true)}
                className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
              >
                Start the test
              </button>
              <Link
                to="/learn"
                className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800"
              >
                Back
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <KnowledgeCheck
              title={`Module ${module.order} test-out`}
              questions={module.testOut.questions}
              onFinish={(a) => recordTestOut(module.id, a)}
              continueLabel="Back to the curriculum"
              onContinue={() => history.back()}
            />
          </div>
        )}
      </div>
    </LessonRulesContext.Provider>
  );
}
