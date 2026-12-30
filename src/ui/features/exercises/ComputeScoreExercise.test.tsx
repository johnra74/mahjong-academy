import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { lesson as l3 } from '@/learning/content/m8-scoring/l3-pairs-and-bonus-tiles';
import type { ComputeScoreExercise as CS } from '@/learning/content/types';
import { ExerciseView } from './registry';

const item = l3.exercise as CS;
const fill = (label: string, v: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value: v } });

describe('ComputeScoreExercise (T146)', () => {
  it('grades the learner’s numbers and shows the full working once right', () => {
    const onAnswer = vi.fn();
    render(
      <MemoryRouter>
        <ExerciseView item={item} mode="exercise" onAnswer={onAnswer} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/South wins on a discard/)).toBeInTheDocument();
    const check = screen.getByRole('button', { name: 'Check my answer' });
    expect(check).toBeDisabled();
    fill('Base points', '32');
    fill('Number of doubles', '2');
    fill('Final score', '128');
    fireEvent.click(check);
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: false }));
    expect(screen.getByText(/the number of doubles is 1, not 2/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Show the first line/ }));
    expect(screen.getByRole('list', { name: 'Lines revealed' })).toHaveTextContent(
      'Going out (Mah Jong): 20 points',
    );

    fill('Number of doubles', '1');
    fill('Final score', '64');
    fireEvent.click(screen.getByRole('button', { name: 'Check my answer' }));
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: true }));
    expect(screen.getByRole('region', { name: 'The full working' })).toBeInTheDocument();
    expect(screen.getByLabelText('Final score')).toBeDisabled();
  });
});
