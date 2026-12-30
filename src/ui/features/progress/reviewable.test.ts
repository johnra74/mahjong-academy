import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '@/learning/content/curriculum';
import { reviewableMistakes } from './reviewable';

describe('reviewableMistakes', () => {
  it('finds each wrong question in its lesson, in order', () => {
    const items = reviewableMistakes(
      [
        { lessonId: 'm1-l2-objective-and-players', questionId: 'm1-l2-q4' },
        { lessonId: 'm1-l1-what-is-mahjong', questionId: 'm1-l1-q1' },
      ],
      CURRICULUM,
    );
    expect(items.map((m) => [m.lesson.id, m.question.id])).toEqual([
      ['m1-l2-objective-and-players', 'm1-l2-q4'],
      ['m1-l1-what-is-mahjong', 'm1-l1-q1'],
    ]);
  });

  it('skips questions and lessons that no longer exist after a content update', () => {
    expect(
      reviewableMistakes(
        [
          { lessonId: 'm1-l1-what-is-mahjong', questionId: 'm1-l1-q99' },
          { lessonId: 'm9-l1-gone', questionId: 'm9-l1-q1' },
        ],
        CURRICULUM,
      ),
    ).toEqual([]);
  });
});
