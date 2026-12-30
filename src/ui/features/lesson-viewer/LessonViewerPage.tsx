import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { findModule } from '@/learning/content/curriculum';
import type { Exercise, Lesson, Module } from '@/learning/content/types';
import {
  lessonStatus,
  missingRequirements,
  requirementsText,
  trackLessons,
} from '@/learning/engine/progression';
import { Demonstration } from '@/ui/components/Demonstration';
import { TableView } from '@/ui/components/TableView';
import { ExerciseView } from '@/ui/features/exercises/registry';
import { LessonRulesContext, useProgress } from '@/ui/state/contexts';
import { lessonRules } from '@/learning/engine/lessonRules';
import { CurriculumSidebar } from './CurriculumSidebar';
import { ExplanationStepView } from './ExplanationStepView';
import { HelpPanel } from './HelpPanel';
import { KnowledgeCheck } from './KnowledgeCheck';
import { MarkupText } from './MarkupText';

type Step =
  | { type: 'objectives' }
  | { type: 'explain'; index: number }
  | { type: 'demo' }
  | { type: 'exercise' }
  | { type: 'check' }
  | { type: 'complete' };

const STEP_NAME: Record<Step['type'], string> = {
  objectives: 'What you will learn',
  explain: 'Explanation',
  demo: 'Demonstration',
  exercise: 'Try it',
  check: 'Knowledge check',
  complete: 'Lesson complete',
};

function stepsOf(lesson: Lesson): Step[] {
  return [
    { type: 'objectives' },
    ...lesson.explanation.map((_, index) => ({ type: 'explain' as const, index })),
    { type: 'demo' },
    { type: 'exercise' },
    { type: 'check' },
    { type: 'complete' },
  ];
}

const renderTable = (t: Parameters<typeof TableView>[0]['table']) => <TableView table={t} />;

/** /learn/:moduleId/:lessonId — the six-part lesson (FR-013) in the three-panel layout (FR-050). */
export function LessonViewerPage() {
  const { moduleId = '', lessonId = '' } = useParams();
  const { progress, curriculum, unlockAll } = useProgress();
  const module = findModule(moduleId, curriculum);
  const lesson = module?.available ? module.lessons.find((l) => l.id === lessonId) : undefined;
  if (!module || !lesson)
    return <Navigate to="/learn" replace state={{ notice: 'That lesson could not be found.' }} />;
  const status = lessonStatus(progress, lesson.id, curriculum, { unlockAll });
  if (status === 'locked') {
    const order = trackLessons(curriculum, lesson.moduleId);
    const prev = order[order.findIndex((l) => l.id === lesson.id) - 1];
    const missing = missingRequirements(progress, module, curriculum);
    const notice =
      !prev && missing.length > 0
        ? `“${lesson.title}” unlocks when you finish Modules ${requirementsText(module.requires ?? [])}, or test out of them.`
        : `“${lesson.title}” unlocks when you finish “${prev?.title ?? 'the previous lesson'}”.`;
    return <Navigate to="/learn" replace state={{ notice }} />;
  }
  return (
    // Everything in the lesson is graded and scored by its own rule set (feature 002).
    <LessonRulesContext.Provider value={lessonRules(lesson)}>
      <LessonViewer key={lesson.id} module={module} lesson={lesson} />
    </LessonRulesContext.Provider>
  );
}

function LessonViewer({ module, lesson }: { module: Module; lesson: Lesson }) {
  const { progress, curriculum, open, setPosition, recordAttempt } = useProgress();
  const steps = useMemo(() => stepsOf(lesson), [lesson]);
  const record = progress.lessons[lesson.id];
  const wasCompleted = record?.status === 'completed';
  const [index, setIndex] = useState(() => {
    const saved =
      progress.currentPosition?.lessonId === lesson.id
        ? progress.currentPosition.step
        : (record?.lastStep ?? 0);
    // Resume at the start of the step; the completion step is not resumed into.
    return Math.min(saved, steps.length - 2);
  });
  const [solved, setSolved] = useState(false);
  const [checkQuestion, setCheckQuestion] = useState<Exercise | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [sheet, setSheet] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = steps[index] ?? { type: 'objectives' };

  useEffect(() => open(lesson.id), [open, lesson.id]);
  useEffect(() => {
    if (step.type !== 'complete') setPosition(lesson.id, index);
  }, [setPosition, lesson.id, index, step.type]);
  const helpItem: Exercise | null =
    step.type === 'exercise'
      ? lesson.exercise
      : step.type === 'check'
        ? (checkQuestion ?? lesson.knowledgeCheck.questions[0] ?? null)
        : null;
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!drawer) return;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const go = useCallback(
    (i: number) => {
      setIndex(Math.max(0, Math.min(steps.length - 1, i)));
      setSolved(false);
      setCheckQuestion(null);
      heading.current?.focus();
    },
    [steps.length],
  );

  const lessons = trackLessons(curriculum, lesson.moduleId);
  const nextLesson = lessons[lessons.findIndex((l) => l.id === lesson.id) + 1];
  const canAdvance =
    step.type !== 'check' &&
    step.type !== 'complete' &&
    (step.type !== 'exercise' || solved || wasCompleted);

  const body = (() => {
    switch (step.type) {
      case 'objectives':
        return (
          <div className="space-y-3">
            <p className="text-lg">In this lesson you will:</p>
            <ul className="list-disc space-y-1 pl-6 text-lg">
              {lesson.objectives.map((o, i) => (
                <li key={i}>
                  <MarkupText text={o} />
                </li>
              ))}
            </ul>
          </div>
        );
      case 'explain': {
        const s = lesson.explanation[step.index];
        return s ? <ExplanationStepView step={s} renderTable={renderTable} /> : null;
      }
      case 'demo':
        return <Demonstration demo={lesson.demonstration} renderTable={renderTable} />;
      case 'exercise':
        return (
          <ExerciseView
            item={lesson.exercise}
            mode="exercise"
            onAnswer={(o) => o.correct && setSolved(true)}
          />
        );
      case 'check':
        return (
          <KnowledgeCheck
            questions={lesson.knowledgeCheck.questions}
            onFinish={(a) => recordAttempt(lesson.id, a)}
            onContinue={() => go(index + 1)}
            onReview={() => go(0)}
            onQuestionChange={setCheckQuestion}
          />
        );
      case 'complete':
        return (
          <div className="space-y-4 text-center">
            <p aria-hidden="true" className="text-5xl">
              🀄
            </p>
            <p className="text-lg">You have completed “{lesson.title}”. Your progress is saved.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {nextLesson ? (
                <Link
                  to={`/learn/${nextLesson.moduleId}/${nextLesson.id}`}
                  className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white hover:bg-jade-800"
                >
                  Next lesson: {nextLesson.title}
                </Link>
              ) : (
                <Link
                  to="/learn"
                  className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
                >
                  Back to the curriculum
                </Link>
              )}
              <button
                type="button"
                onClick={() => go(0)}
                className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800"
              >
                Review this lesson
              </button>
            </div>
          </div>
        );
    }
  })();

  const help = (
    <HelpPanel
      {...(helpItem ? { hints: helpItem.hints, hintKey: JSON.stringify(helpItem.prompt) } : {})}
      {...(lesson.asides ? { asides: lesson.asides } : {})}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)_17rem] lg:gap-6">
      <aside className="hidden lg:block">
        <CurriculumSidebar currentLessonId={lesson.id} />
      </aside>

      <article className="min-w-0 pb-20 sm:pb-4">
        <nav aria-label="Breadcrumb" className="mb-2 text-sm text-ink-700">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link to="/learn" className="underline">
                Learn
              </Link>{' '}
              ›
            </li>
            <li>
              Module {module.order}: {module.title} ›
            </li>
            <li aria-current="page" className="font-semibold text-ink-900">
              {lesson.title}
            </li>
          </ol>
        </nav>
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="mb-3 rounded-md border border-jade-700 px-3 py-1 text-sm font-semibold text-jade-800 lg:hidden"
        >
          All lessons
        </button>
        <div className="mb-4">
          <div className="flex justify-between text-sm text-ink-700">
            <span>
              Step {index + 1} of {steps.length}: {STEP_NAME[step.type]}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={index + 1}
            className="mt-1 h-2 overflow-hidden rounded-full bg-ivory-200"
          >
            <div
              className="h-full bg-jade-600 transition-all"
              style={{ width: `${((index + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
        <h1
          ref={heading}
          tabIndex={-1}
          className="mb-4 font-display text-3xl text-jade-800 outline-none"
        >
          {lesson.title}
        </h1>
        <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">{body}</div>
        {step.type !== 'complete' && (
          <div className="mt-4 flex justify-between gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800 disabled:opacity-40"
            >
              Back
            </button>
            {step.type !== 'check' && (
              <button
                type="button"
                onClick={() => go(index + 1)}
                disabled={!canAdvance}
                className="rounded-md bg-jade-700 px-4 py-2 font-semibold text-white hover:bg-jade-800 disabled:opacity-40"
              >
                {step.type === 'exercise' && !canAdvance
                  ? 'Solve the exercise to continue'
                  : 'Continue'}
              </button>
            )}
          </div>
        )}
        <div className="mt-6 hidden rounded-xl bg-ivory-100 p-4 sm:block lg:hidden">{help}</div>
      </article>

      <aside className="hidden lg:block">{help}</aside>

      {/* Small screens: a bottom sheet for hints and tips. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ivory-300 bg-ivory-50 sm:hidden">
        <button
          type="button"
          aria-expanded={sheet}
          aria-controls="help-sheet"
          onClick={() => setSheet((s) => !s)}
          className="w-full px-4 py-3 text-left font-semibold text-jade-800"
        >
          {sheet ? 'Hide hints and tips' : 'Hints and tips'}
        </button>
        <div id="help-sheet" hidden={!sheet} className="max-h-[50vh] overflow-y-auto px-4 pb-4">
          {help}
        </div>
      </div>

      {drawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All lessons"
          className="fixed inset-0 z-40 flex bg-ink-900/40 lg:hidden"
        >
          <div className="h-full w-80 max-w-[85vw] overflow-y-auto bg-ivory-50 p-4">
            <button
              type="button"
              ref={closeButton}
              onClick={() => setDrawer(false)}
              className="mb-3 rounded-md border border-jade-700 px-3 py-1 text-sm font-semibold text-jade-800"
            >
              Close
            </button>
            <CurriculumSidebar currentLessonId={lesson.id} onNavigate={() => setDrawer(false)} />
          </div>
          <button
            type="button"
            aria-label="Close lessons"
            className="flex-1"
            onClick={() => setDrawer(false)}
          />
        </div>
      )}
    </div>
  );
}
