import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { getRuleSet } from '@/engine/rules/registry';
import { lesson as l2 } from '@/learning/content/hk-hong-kong/l2-everyday-faan';
import { lesson as l5 } from '@/learning/content/hk-hong-kong/l5-who-pays';
import type { Exercise } from '@/learning/content/types';
import { LessonRulesContext } from '@/ui/state/contexts';
import { ExerciseView } from './registry';

const show = (item: Exercise, mode: 'exercise' | 'check' = 'exercise') => {
  const onAnswer = vi.fn();
  render(
    <MemoryRouter>
      <LessonRulesContext.Provider value={getRuleSet('hong-kong')}>
        <ExerciseView item={item} mode={mode} onAnswer={onAnswer} />
      </LessonRulesContext.Provider>
    </MemoryRouter>,
  );
  return onAnswer;
};
const chip = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const total = () => screen.getByLabelText('2. Total faan');
const check = () => screen.getByRole('button', { name: 'Check my answer' });

describe('CountFaanExercise (T054)', () => {
  it('toggles pattern chips, names a missed pattern, then accepts the right count', () => {
    const onAnswer = show(l2.exercise);
    expect(screen.getByText(/South wins by drawing the winning tile/)).toBeInTheDocument();
    expect(check()).toBeDisabled();

    fireEvent.click(chip('All Chows'));
    expect(chip('All Chows')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(chip('Concealed hand'));
    fireEvent.click(chip('Self-drawn'));
    fireEvent.change(total(), { target: { value: '3' } });
    fireEvent.click(check());
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: false }));
    expect(screen.getByText(/you missed Own Flower, worth 1 faan here/)).toBeInTheDocument();

    fireEvent.click(chip('Own Flower'));
    fireEvent.change(total(), { target: { value: '4' } });
    fireEvent.click(check());
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: true }));
    expect(total()).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Check my answer' })).not.toBeInTheDocument();
    expect(screen.getByText('The full count')).toBeInTheDocument();
  });

  it('unpresses a chip when it is clicked again', () => {
    show(l2.exercise);
    fireEvent.click(chip('All Chows'));
    fireEvent.click(chip('All Chows'));
    expect(chip('All Chows')).toHaveAttribute('aria-pressed', 'false');
  });

  it('in a knowledge check, locks after one answer, right or wrong', () => {
    const onAnswer = show(l2.exercise, 'check');
    fireEvent.change(total(), { target: { value: '1' } });
    fireEvent.click(check());
    expect(onAnswer).toHaveBeenCalledWith(expect.objectContaining({ correct: false }));
    expect(total()).toBeDisabled();
  });
});

describe('ComputeScoreExercise under Hong Kong rules (T054)', () => {
  it('asks for faan, base payment and what the shooter pays', () => {
    const onAnswer = show(l5.exercise);
    fireEvent.change(screen.getByLabelText('Faan'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Base payment'), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText(/Paid by the player who gave up the tile/), {
      target: { value: '8' },
    });
    fireEvent.click(check());
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: false }));
    fireEvent.change(screen.getByLabelText(/Paid by the player who gave up the tile/), {
      target: { value: '16' },
    });
    fireEvent.click(check());
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: true }));
  });
});
