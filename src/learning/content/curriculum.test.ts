import { describe, expect, it } from 'vitest';
import { CURRICULUM, allLessons, buildCurriculum, findLesson, findModule } from './curriculum';
import { findTerm } from './glossary';

describe('curriculum', () => {
  it('lists modules in order and marks unbuilt ones unavailable', () => {
    const c = buildCurriculum({}, 'v');
    expect(c.modules).toHaveLength(9);
    expect(c.modules.every((m) => !m.available && m.lessons.length === 0)).toBe(true);
    expect(allLessons(c)).toEqual([]);
  });

  it('finds lessons and modules', () => {
    const first = allLessons()[0]!;
    expect(findLesson(first.id)?.title).toBe(first.title);
    expect(findLesson('nope')).toBeUndefined();
    expect(findModule('m1')?.available).toBe(true);
    expect(findModule('m9')).toBeUndefined();
    expect(CURRICULUM.modules.filter((m) => m.available).map((m) => m.id)).toEqual(
      expect.arrayContaining(['m1', 'm2']),
    );
  });

  it('looks up glossary terms', () => {
    expect(findTerm('wall')?.term).toBe('Wall');
    expect(findTerm('nope')).toBeUndefined();
  });
});
