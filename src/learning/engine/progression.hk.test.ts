import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import { CURRICULUM, findModule } from '../content/curriculum';
import { h, hs } from '../content/helpers';
import { lesson as m6l2 } from '../content/m6-winning-hand/l1-four-sets-and-a-pair';
import type { Attempt, IsHandCompleteExercise, LearnerProgress } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import './graders';
import { lessonRules } from './lessonRules';
import {
  coreLessons,
  initialProgress,
  lessonStatus,
  missingRequirements,
  nextStep,
  reconcile,
  recordAttempt,
  recordTestOut,
  requirementsText,
  trackLessons,
} from './progression';

const pass: Attempt = { startedAt: 'a', finishedAt: 'b', score: 1, answers: [] };
const hk = findModule('hk')!;
const firstHk = hk.lessons[0]!.id;
const complete = (p: LearnerProgress, ids: string[]) =>
  ids.reduce((acc, id) => recordAttempt(acc, id, pass), p);
const lessonsOf = (...mods: string[]) =>
  CURRICULUM.modules.filter((m) => mods.includes(m.id)).flatMap((m) => m.lessons.map((l) => l.id));

describe('the Hong Kong module unlocks after Modules 1–6 (T049, FR-HK-013)', () => {
  it('is locked until every lesson of Modules 1–6 is done', () => {
    let p = initialProgress(CURRICULUM.version);
    expect(lessonStatus(p, firstHk, CURRICULUM)).toBe('locked');
    expect(requirementsText(missingRequirements(p, hk, CURRICULUM))).toBe('1–6');
    p = complete(p, lessonsOf('m1', 'm2', 'm3', 'm4', 'm5'));
    expect(lessonStatus(p, firstHk, CURRICULUM)).toBe('locked');
    expect(missingRequirements(p, hk, CURRICULUM)).toEqual(['m6']);
    p = complete(p, lessonsOf('m6'));
    expect(lessonStatus(p, firstHk, CURRICULUM)).toBe('available');
    // Its lessons then open one after another, independent of Modules 7 and 8.
    expect(lessonStatus(p, hk.lessons[1]!.id, CURRICULUM)).toBe('locked');
    p = recordAttempt(p, firstHk, pass);
    expect(lessonStatus(p, hk.lessons[1]!.id, CURRICULUM)).toBe('available');
  });

  it('opens when Modules 1–6 are tested out instead', () => {
    let p = initialProgress(CURRICULUM.version);
    for (const id of ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] as const)
      p = recordTestOut(p, id, pass, CURRICULUM);
    expect(lessonStatus(p, firstHk, CURRICULUM)).toBe('available');
  });

  it('opens with unlock-all', () => {
    const p = initialProgress(CURRICULUM.version);
    expect(lessonStatus(p, firstHk, CURRICULUM, { unlockAll: true })).toBe('available');
  });

  it('is never the next step and is not needed to complete the curriculum', () => {
    expect(coreLessons(CURRICULUM).some((l) => l.id.startsWith('hk-'))).toBe(false);
    expect(trackLessons(CURRICULUM, 'hk').map((l) => l.id)).toEqual(hk.lessons.map((l) => l.id));
    let p = complete(
      initialProgress(CURRICULUM.version),
      coreLessons(CURRICULUM).map((l) => l.id),
    );
    expect(nextStep(p, CURRICULUM)).toBe('curriculumComplete');
    // A Hong Kong lesson in progress does not take over "Continue".
    p = { ...p, currentPosition: { lessonId: firstHk, step: 2 } };
    p = {
      ...p,
      lessons: { ...p.lessons, [firstHk]: { ...p.lessons[firstHk]!, status: 'inProgress' } },
    };
    expect(nextStep(p, CURRICULUM)).toBe('curriculumComplete');
  });

  it('keeps Hong Kong records when reconciling', () => {
    const p = recordAttempt(initialProgress('old'), firstHk, pass);
    const r = reconcile(p, CURRICULUM);
    expect(r.dropped).toEqual([]);
    expect(r.progress.lessons[firstHk]?.status).toBe('completed');
  });
});

describe('lessons are graded by their own rule set (T049, FR-HK-012)', () => {
  it('a Chinese Classical lesson uses Chinese Classical rules', () => {
    expect(lessonRules(m6l2).id).toBe('chinese-classical');
    expect(lessonRules(hk.lessons[0]).id).toBe('hong-kong');
    expect(lessonRules(undefined).id).toBe('chinese-classical');
  });

  it('a complete hand worth under 3 faan is still "complete" in Module 6', () => {
    // A hand that would be a chicken hand (1 faan) under Hong Kong rules.
    const item: IsHandCompleteExercise = {
      kind: 'isHandComplete',
      prompt: 'Complete?',
      hints: ['h'],
      hand: h('c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9'),
      exposed: hs('c4 c5 c6'),
    };
    const rules = lessonRules(m6l2);
    const key = answerKey(item, rules);
    const r = grade(item, { kind: 'isHandComplete', complete: key as boolean }, rules);
    expect(r.correct).toBe(true);
    expect(r.feedback.map(renderExplanation).join(' ')).not.toMatch(/faan/);
  });
});
