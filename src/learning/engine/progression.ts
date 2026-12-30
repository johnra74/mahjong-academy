/**
 * Curriculum progression (contracts/learning-content.md, data-model.md §4 LessonProgress).
 * Pure functions: they take and return LearnerProgress and never touch storage.
 */
import { allLessons } from '../content/curriculum';
import type {
  Attempt,
  Curriculum,
  LearnerProgress,
  LessonId,
  LessonRecord,
  LessonStatus,
  Module,
  ModuleId,
  QuestionId,
} from '../content/types';

export const PASS_THRESHOLD = 0.8;

export function initialProgress(contentVersion: string): LearnerProgress {
  return { lessons: {}, modulesTestedOut: [], contentVersion };
}

const emptyRecord = (): LessonRecord => ({
  status: 'inProgress',
  attempts: 0,
  wrongQuestionIds: [],
});

const isCore = (m: Pick<Module, 'track'>) => (m.track ?? 'core') === 'core';

/** The Chinese Classical course: the modules on the core track. */
export function coreModules(curriculum: Curriculum): Module[] {
  return curriculum.modules.filter(isCore);
}

/** Every lesson of the available core modules, in order. */
export function coreLessons(curriculum: Curriculum) {
  return coreModules(curriculum)
    .filter((m) => m.available)
    .flatMap((m) => m.lessons);
}

/** The lessons a lesson is ordered among: the core course, or its own module's. */
export function trackLessons(curriculum: Curriculum, moduleId: ModuleId) {
  const m = curriculum.modules.find((x) => x.id === moduleId);
  return !m || isCore(m) ? coreLessons(curriculum) : m.lessons;
}

/** "1–6" for m1 to m6; "1, 3 and 5" otherwise. */
export function requirementsText(ids: readonly ModuleId[]): string {
  const n = ids.map((id) => Number(id.slice(1)));
  if (n.length > 1 && n.every((x, i) => i === 0 || x === (n[i - 1] ?? 0) + 1))
    return `${n[0] ?? ''}–${n[n.length - 1] ?? ''}`;
  if (n.length <= 1) return String(n[0] ?? '');
  return `${n.slice(0, -1).join(', ')} and ${n[n.length - 1] ?? ''}`;
}

/** A module is done when every lesson is completed or it was tested out. */
export function moduleDone(p: LearnerProgress, m: Module): boolean {
  return (
    p.modulesTestedOut.includes(m.id) ||
    (m.available &&
      m.lessons.length > 0 &&
      m.lessons.every((l) => p.lessons[l.id]?.status === 'completed'))
  );
}

/** Required modules not yet done (FR-HK-013); empty when the module is open. */
export function missingRequirements(
  p: LearnerProgress,
  m: Pick<Module, 'requires'>,
  curriculum: Curriculum,
): ModuleId[] {
  return (m.requires ?? []).filter((id) => {
    const r = curriculum.modules.find((x) => x.id === id);
    return !r || !moduleDone(p, r);
  });
}

export function lessonStatus(
  p: LearnerProgress,
  lessonId: LessonId,
  curriculum: Curriculum,
  opts: { unlockAll?: boolean } = {},
): LessonStatus {
  const record = p.lessons[lessonId];
  if (record) return record.status;
  const module = curriculum.modules.find(
    (m) => m.available && m.lessons.some((l) => l.id === lessonId),
  );
  if (!module) return 'locked';
  if (opts.unlockAll) return 'available';
  // Core lessons unlock one after another through the whole course; a module of another track
  // opens when its required modules are done, then its lessons unlock in turn.
  const order = isCore(module) ? coreLessons(curriculum) : module.lessons;
  const index = order.findIndex((l) => l.id === lessonId);
  if (index === 0)
    return missingRequirements(p, module, curriculum).length === 0 ? 'available' : 'locked';
  const previous = order[index - 1];
  return previous && p.lessons[previous.id]?.status === 'completed' ? 'available' : 'locked';
}

export function markOpened(p: LearnerProgress, lessonId: LessonId): LearnerProgress {
  if (p.lessons[lessonId]) return p;
  return { ...p, lessons: { ...p.lessons, [lessonId]: emptyRecord() } };
}

export function setPosition(p: LearnerProgress, lessonId: LessonId, step: number): LearnerProgress {
  const record = p.lessons[lessonId] ?? emptyRecord();
  return {
    ...p,
    currentPosition: { lessonId, step },
    lessons: { ...p.lessons, [lessonId]: { ...record, lastStep: step } },
  };
}

export function recordAttempt(
  p: LearnerProgress,
  lessonId: LessonId,
  attempt: Attempt,
): LearnerProgress {
  const prev = p.lessons[lessonId] ?? emptyRecord();
  const wrongNow = attempt.answers.filter((a) => !a.correct).map((a) => a.questionId);
  const rightNow = new Set(attempt.answers.filter((a) => a.correct).map((a) => a.questionId));
  const wrong = [...new Set([...prev.wrongQuestionIds, ...wrongNow])].filter(
    (q) => !rightNow.has(q),
  );
  const record: LessonRecord = {
    ...prev,
    attempts: prev.attempts + 1,
    bestScore: Math.max(prev.bestScore ?? 0, attempt.score),
    wrongQuestionIds: wrong,
    status:
      prev.status === 'completed' || attempt.score >= PASS_THRESHOLD ? 'completed' : 'inProgress',
  };
  return { ...p, lessons: { ...p.lessons, [lessonId]: record } };
}

/** Passing a module's test-out completes all its lessons (FR-020, P-3). Failing changes nothing. */
export function recordTestOut(
  p: LearnerProgress,
  moduleId: ModuleId,
  attempt: Attempt,
  curriculum: Curriculum,
): LearnerProgress {
  if (attempt.score < PASS_THRESHOLD) return p;
  const module = curriculum.modules.find((m) => m.id === moduleId);
  if (!module?.available) return p;
  const lessons = { ...p.lessons };
  for (const l of module.lessons) {
    const prev = lessons[l.id] ?? emptyRecord();
    lessons[l.id] = { ...prev, status: 'completed' };
  }
  const modulesTestedOut = p.modulesTestedOut.includes(moduleId)
    ? p.modulesTestedOut
    : [...p.modulesTestedOut, moduleId];
  return { ...p, lessons, modulesTestedOut };
}

export type NextStep =
  { lessonId: LessonId; step: number } | 'curriculumComplete' | 'moreComingSoon';

/**
 * Where "Continue" should take the learner (FR-049). Only the core course counts: the Hong Kong
 * module is an extra, never the next step and never needed for "curriculum complete" (FR-HK-013).
 */
export function nextStep(p: LearnerProgress, curriculum: Curriculum): NextStep {
  const pos = p.currentPosition;
  const core = coreLessons(curriculum);
  if (
    pos &&
    p.lessons[pos.lessonId]?.status === 'inProgress' &&
    core.some((l) => l.id === pos.lessonId)
  ) {
    return { lessonId: pos.lessonId, step: pos.step };
  }
  const next = core.find((l) => p.lessons[l.id]?.status !== 'completed');
  if (next) return { lessonId: next.id, step: p.lessons[next.id]?.lastStep ?? 0 };
  return coreModules(curriculum).every((m) => m.available)
    ? 'curriculumComplete'
    : 'moreComingSoon';
}

export function mistakesToReview(
  p: LearnerProgress,
): { lessonId: LessonId; questionId: QuestionId }[] {
  return Object.entries(p.lessons).flatMap(([lessonId, r]) =>
    r.wrongQuestionIds.map((questionId) => ({ lessonId, questionId })),
  );
}

/** Removes a question from the review list once the learner answers it correctly in review. */
export function resolveMistake(
  p: LearnerProgress,
  lessonId: LessonId,
  questionId: QuestionId,
): LearnerProgress {
  const r = p.lessons[lessonId];
  if (!r) return p;
  return {
    ...p,
    lessons: {
      ...p.lessons,
      [lessonId]: { ...r, wrongQuestionIds: r.wrongQuestionIds.filter((q) => q !== questionId) },
    },
  };
}

/**
 * Drops progress for lessons that no longer exist after a content update. Lessons of modules that
 * are listed but not yet available are kept.
 */
export function reconcile(
  p: LearnerProgress,
  curriculum: Curriculum,
): { progress: LearnerProgress; dropped: LessonId[] } {
  const known = new Set(allLessons(curriculum).map((l) => l.id));
  const pending = new Set(curriculum.modules.filter((m) => !m.available).map((m) => m.id));
  const dropped: LessonId[] = [];
  const lessons: LearnerProgress['lessons'] = {};
  for (const [id, r] of Object.entries(p.lessons)) {
    const moduleId = id.split('-')[0] as ModuleId;
    if (known.has(id) || pending.has(moduleId)) lessons[id] = r;
    else dropped.push(id);
  }
  const progress: LearnerProgress = { ...p, lessons, contentVersion: curriculum.version };
  if (p.currentPosition && !lessons[p.currentPosition.lessonId]) delete progress.currentPosition;
  return { progress, dropped };
}
