import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { DRAGON_HAND } from '@/learning/content/m8-scoring/l1-how-scoring-works';
import { scoreLessonHand, settleLessonHand } from '@/learning/engine/grade.score';
import { HandOutcomePanel } from './HandOutcomePanel';
import { newSession } from './sessionLogic';

describe('HandOutcomePanel (T147)', () => {
  it('shows the winner’s score and the settlement for a win', () => {
    const { hand } = newSession(4, chineseClassical, { pace: 'normal', coachingOn: true });
    const won = {
      ...hand,
      dealer: 'east' as const,
      outcome: {
        type: 'win' as const,
        winner: 'west' as const,
        by: 'discard' as const,
        from: 'north' as const,
        breakdown: scoreLessonHand(DRAGON_HAND),
        settlement: settleLessonHand(
          { ...DRAGON_HAND, seatWind: 'west' },
          { east: 0, south: 0, north: 0 },
        ),
      },
    };
    render(
      <MemoryRouter>
        <HandOutcomePanel hand={won} rules={chineseClassical} onPlayAgain={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('region', { name: 'The winner’s score' })).toHaveTextContent(
      'Score: 48',
    );
    expect(screen.getByRole('region', { name: 'Settlement' })).toHaveTextContent(
      /Ming pays Lan 96/,
    );
    expect(screen.getByRole('link', { name: 'Module 8' })).toHaveAttribute('href', '/learn');
  });
});
