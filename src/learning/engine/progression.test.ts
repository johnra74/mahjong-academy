import { describe, expect, it } from 'vitest';
import { buildCurriculum } from '../content/curriculum';
import type { Attempt, KnowledgeCheck, Lesson, LearnerProgress, ModuleId } from '../content/types';
import {
  initialProgress,
  lessonStatus,
  markOpened,
  mistakesToReview,
  nextStep,
  reconcile,
  recordAttempt,
  recordTestOut,
  resolveMistake,
  setPosition,
} from './progression';

const check: KnowledgeCheck = { questions: [], passThreshold: 0.8 };
const lesson = (moduleId: ModuleId, n: number): Lesson => ({
  id: `${moduleId}-l${n}-x`,
  moduleId,
  order: n,
  title: `${moduleId} lesson ${n}`,
  objectives: ['o'],
  explanation: [{ text: 't' }],
  demonstration: { steps: [] },
  exercise: { kind: 'multipleChoice', prompt: 'p', hints: ['h'], options: [] },
  knowledgeCheck: check,
  introducesTerms: [],
  ruleRefs: [],
});
const mod = (id: ModuleId, n: number) => ({
  lessons: Array.from({ length: n }, (_, i) => lesson(id, i + 1)),
  testOut: check,
});

// m1 (2 lessons), m2 (2 lessons), m3 missing (coming soon), m4 (1 lesson)
const curriculum = buildCurriculum({ m1: mod('m1', 2), m2: mod('m2', 2), m4: mod('m4', 1) }, 'v1');

const attempt = (score: number, wrong: string[] = [], right: string[] = []): Attempt => ({
  startedAt: '2026-12-28T10:00:00.000Z',
  finishedAt: '2026-12-28T10:05:00.000Z',
  score,
  answers: [
    ...wrong.map((q) => ({ questionId: q, correct: false })),
    ...right.map((q) => ({ questionId: q, correct: true })),
  ],
});

describe('lessonStatus (P-1)', () => {
  it('the first lesson of M1 starts as available; the rest are locked', () => {
    const p = initialProgress('v1');
    expect(lessonStatus(p, 'm1-l1-x', curriculum)).toBe('available');
    expect(lessonStatus(p, 'm1-l2-x', curriculum)).toBe('locked');
    expect(lessonStatus(p, 'm2-l1-x', curriculum)).toBe('locked');
  });

  it('opening a lesson marks it in progress', () => {
    const p = markOpened(initialProgress('v1'), 'm1-l1-x');
    expect(lessonStatus(p, 'm1-l1-x', curriculum)).toBe('inProgress');
    expect(markOpened(p, 'm1-l1-x')).toBe(p);
  });

  it('unknown lessons are locked', () => {
    expect(lessonStatus(initialProgress('v1'), 'm9-l1-x', curriculum)).toBe('locked');
  });

  it('unlockAll makes every lesson at least available', () => {
    expect(lessonStatus(initialProgress('v1'), 'm4-l1-x', curriculum, { unlockAll: true })).toBe(
      'available',
    );
  });
});

describe('recordAttempt (P-1, P-2)', () => {
  it('a score ≥ 0.8 completes the lesson and unlocks the next', () => {
    const p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(0.8));
    expect(lessonStatus(p, 'm1-l1-x', curriculum)).toBe('completed');
    expect(lessonStatus(p, 'm1-l2-x', curriculum)).toBe('available');
    expect(p.lessons['m1-l1-x']).toMatchObject({ bestScore: 0.8, attempts: 1 });
  });

  it('a score < 0.8 stays in progress; attempts are unlimited', () => {
    let p = initialProgress('v1');
    for (let i = 0; i < 5; i++) p = recordAttempt(p, 'm1-l1-x', attempt(0.6, ['q1']));
    expect(lessonStatus(p, 'm1-l1-x', curriculum)).toBe('inProgress');
    expect(p.lessons['m1-l1-x']?.attempts).toBe(5);
    expect(lessonStatus(p, 'm1-l2-x', curriculum)).toBe('locked');
  });

  it('retaking never lowers status or best score', () => {
    let p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(1));
    p = recordAttempt(p, 'm1-l1-x', attempt(0.2, ['q2']));
    expect(p.lessons['m1-l1-x']).toMatchObject({ status: 'completed', bestScore: 1, attempts: 2 });
  });

  it('tracks wrong answers: adds new ones, removes ones answered correctly', () => {
    let p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(0.6, ['q1', 'q2']));
    p = recordAttempt(p, 'm1-l1-x', attempt(0.8, ['q3'], ['q1']));
    expect(p.lessons['m1-l1-x']?.wrongQuestionIds).toEqual(['q2', 'q3']);
  });
});

describe('recordTestOut (P-3)', () => {
  it('passing completes every lesson of the module and unlocks the next module', () => {
    const p = recordTestOut(initialProgress('v1'), 'm1', attempt(0.9), curriculum);
    expect(lessonStatus(p, 'm1-l1-x', curriculum)).toBe('completed');
    expect(lessonStatus(p, 'm1-l2-x', curriculum)).toBe('completed');
    expect(lessonStatus(p, 'm2-l1-x', curriculum)).toBe('available');
    expect(p.modulesTestedOut).toEqual(['m1']);
  });

  it('failing changes nothing', () => {
    const p0 = initialProgress('v1');
    expect(recordTestOut(p0, 'm1', attempt(0.5), curriculum)).toEqual(p0);
  });

  it('keeps earlier best scores', () => {
    let p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(1));
    p = recordTestOut(p, 'm1', attempt(0.8), curriculum);
    expect(p.lessons['m1-l1-x']?.bestScore).toBe(1);
  });
});

describe('gating across unavailable modules', () => {
  it('skips "coming soon" modules when unlocking the next lesson', () => {
    let p: LearnerProgress = initialProgress('v1');
    for (const id of ['m1-l1-x', 'm1-l2-x', 'm2-l1-x', 'm2-l2-x'])
      p = recordAttempt(p, id, attempt(1));
    expect(lessonStatus(p, 'm4-l1-x', curriculum)).toBe('available');
  });
});

describe('nextStep (FR-049)', () => {
  it('starts at the first lesson', () => {
    expect(nextStep(initialProgress('v1'), curriculum)).toEqual({ lessonId: 'm1-l1-x', step: 0 });
  });

  it('resumes the saved step in the current lesson', () => {
    const p = setPosition(markOpened(initialProgress('v1'), 'm1-l1-x'), 'm1-l1-x', 3);
    expect(nextStep(p, curriculum)).toEqual({ lessonId: 'm1-l1-x', step: 3 });
    expect(p.lessons['m1-l1-x']?.lastStep).toBe(3);
  });

  it('reports more content coming when every available lesson is done', () => {
    let p = initialProgress('v1');
    for (const id of ['m1-l1-x', 'm1-l2-x', 'm2-l1-x', 'm2-l2-x', 'm4-l1-x'])
      p = recordAttempt(p, id, attempt(1));
    expect(nextStep(p, curriculum)).toBe('moreComingSoon');
  });

  it('reports curriculum complete when every module is available and done', () => {
    const full = buildCurriculum(
      {
        m1: mod('m1', 1),
        m2: mod('m2', 1),
        m3: mod('m3', 1),
        m4: mod('m4', 1),
        m5: mod('m5', 1),
        m6: mod('m6', 1),
        m7: mod('m7', 1),
        m8: mod('m8', 1),
      },
      'v1',
    );
    let p = initialProgress('v1');
    for (const m of full.modules) p = recordAttempt(p, `${m.id}-l1-x`, attempt(1));
    expect(nextStep(p, full)).toBe('curriculumComplete');
  });
});

describe('mistakesToReview (FR-045)', () => {
  it('lists wrong questions by lesson', () => {
    const p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(0.6, ['q1', 'q2']));
    expect(mistakesToReview(p)).toEqual([
      { lessonId: 'm1-l1-x', questionId: 'q1' },
      { lessonId: 'm1-l1-x', questionId: 'q2' },
    ]);
  });
});

describe('resolveMistake', () => {
  it('removes one question from the review list', () => {
    const p = recordAttempt(initialProgress('v1'), 'm1-l1-x', attempt(0.6, ['q1', 'q2']));
    expect(resolveMistake(p, 'm1-l1-x', 'q1').lessons['m1-l1-x']?.wrongQuestionIds).toEqual(['q2']);
    expect(resolveMistake(p, 'm9-none', 'q1')).toBe(p);
  });
});

describe('recordTestOut for a module that is not available', () => {
  it('changes nothing', () => {
    const p = initialProgress('v1');
    expect(recordTestOut(p, 'm3', attempt(1), curriculum)).toBe(p);
  });
});

describe('reconcile (edge case: content updates)', () => {
  it('drops lessons that no longer exist and reports them', () => {
    let p = recordAttempt(initialProgress('old'), 'm1-l1-x', attempt(1));
    p = recordAttempt(p, 'm1-l9-gone', attempt(1));
    p = setPosition(p, 'm1-l9-gone', 2);
    const { progress, dropped } = reconcile(p, curriculum);
    expect(dropped).toEqual(['m1-l9-gone']);
    expect(Object.keys(progress.lessons)).toEqual(['m1-l1-x']);
    expect(progress.currentPosition).toBeUndefined();
    expect(progress.contentVersion).toBe('v1');
  });

  it('keeps progress for modules that are temporarily unavailable', () => {
    const p = recordAttempt(initialProgress('v1'), 'm3-l1-x', attempt(1));
    expect(reconcile(p, curriculum).dropped).toEqual([]);
  });
});

describe('the real curriculum gates every module in order (T122, T173)', () => {
  it('opens the first M6 lesson only after the last M5 lesson', async () => {
    const { CURRICULUM, allLessons } = await import('../content/curriculum');
    const ids = allLessons(CURRICULUM).map((l) => l.id);
    const lastM5 = ids.filter((id) => id.startsWith('m5-')).at(-1) as string;
    const firstM6 = ids.find((id) => id.startsWith('m6-')) as string;
    expect(ids.indexOf(firstM6)).toBe(ids.indexOf(lastM5) + 1);
    let p = initialProgress(CURRICULUM.version);
    expect(lessonStatus(p, firstM6, CURRICULUM)).toBe('locked');
    p = recordAttempt(p, lastM5, { startedAt: 'a', finishedAt: 'b', score: 1, answers: [] });
    expect(lessonStatus(p, firstM6, CURRICULUM)).toBe('available');
    expect(CURRICULUM.modules.filter((m) => m.available).map((m) => m.id)).toEqual([
      'm1',
      'm2',
      'm3',
      'm4',
      'm5',
      'm6',
      'm7',
      'm8',
      'hk',
    ]);
  });

  it('opens M8 only after the last M7 lesson, now that M7 is built', async () => {
    const { CURRICULUM, allLessons } = await import('../content/curriculum');
    const ids = allLessons(CURRICULUM).map((l) => l.id);
    const lastM6 = ids.filter((id) => id.startsWith('m6-')).at(-1) as string;
    const firstM7 = ids.find((id) => id.startsWith('m7-')) as string;
    const lastM7 = ids.filter((id) => id.startsWith('m7-')).at(-1) as string;
    const firstM8 = ids.find((id) => id.startsWith('m8-')) as string;
    const done = { startedAt: 'a', finishedAt: 'b', score: 1, answers: [] };
    let p = recordAttempt(initialProgress(CURRICULUM.version), lastM6, done);
    expect(lessonStatus(p, firstM7, CURRICULUM)).toBe('available');
    expect(lessonStatus(p, firstM8, CURRICULUM)).toBe('locked');
    p = recordAttempt(p, lastM7, done);
    expect(lessonStatus(p, firstM8, CURRICULUM)).toBe('available');
    expect(allLessons(CURRICULUM)).toHaveLength(49);
  });
});
