import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { lesson as l2 } from '@/learning/content/m7-strategy/l2-what-to-keep';
import { lesson as l4 } from '@/learning/content/m7-strategy/l4-reading-the-table';
import type { ChooseDiscardExercise as CD } from '@/learning/content/types';
import { ExerciseView } from './registry';

const show = (item: CD, mode: 'exercise' | 'check' = 'exercise') => {
  const onAnswer = vi.fn();
  render(
    <MemoryRouter>
      <ExerciseView item={item} mode={mode} onAnswer={onAnswer} />
    </MemoryRouter>,
  );
  return onAnswer;
};
const rack = () => screen.getByRole('list', { name: /Your hand: select the tile to discard/ });
const tile = (name: string) =>
  within(rack()).getAllByRole('button', { name: new RegExp(`^${name}, tile`) })[0] as HTMLElement;

describe('ChooseDiscardExercise (T167)', () => {
  it('explains a weak choice with both tiles, lets the learner try again, then accepts the best', () => {
    const onAnswer = show(l2.exercise as CD);
    expect(screen.getByRole('button', { name: 'Select a tile to discard' })).toBeDisabled();

    fireEvent.click(tile('Five of Dots'));
    fireEvent.click(screen.getByRole('button', { name: 'Discard the Five of Dots' }));
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: false }));
    expect(
      screen.getByText(
        /an isolated Nine of Bamboo can only join a Chow as 7-8-9, while your Five of Dots/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/Select another tile and try again/)).toBeInTheDocument();

    fireEvent.click(tile('Nine of Bamboo'));
    fireEvent.click(screen.getByRole('button', { name: 'Discard the Nine of Bamboo' }));
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: true }));
    expect(screen.queryByRole('button', { name: /^Discard the/ })).not.toBeInTheDocument();
  });

  it('shows the discards on the table, and in a check the first answer is final', () => {
    const onAnswer = show(l4.exercise as CD, 'check');
    const pile = screen.getByRole('region', { name: 'Discards on the table' });
    expect(within(pile).getAllByRole('img', { name: 'North Wind' })).toHaveLength(3);
    fireEvent.click(tile('East Wind'));
    fireEvent.click(screen.getByRole('button', { name: 'Discard the East Wind' }));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenLastCalledWith(expect.objectContaining({ correct: false }));
    expect(screen.queryByRole('button', { name: /^Discard the/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/try again/)).not.toBeInTheDocument();
  });

  it('shows opponents’ exposed sets and the learner’s own', () => {
    show({
      ...(l4.exercise as CD),
      hand: (l4.exercise as CD).hand.slice(3),
      exposed: [(l4.exercise as CD).hand.slice(0, 3)],
      opponentSets: [['wind-east', 'wind-east', 'wind-east']],
    } as CD);
    expect(screen.getByRole('region', { name: 'Other players’ exposed sets' })).toBeInTheDocument();
    expect(screen.getByText('Your exposed sets')).toBeInTheDocument();
  });
});
