import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { kindId } from '@/domain/tiles';
import { Tile } from './Tile';

describe('<Tile>', () => {
  it('is an image with the tile name when not interactive', () => {
    render(<Tile tile={kindId('dot-5')} />);
    expect(screen.getByRole('img', { name: 'Five of Dots' })).toBeInTheDocument();
  });

  it('hides the face when face down', () => {
    render(<Tile tile={kindId('dot-5')} faceDown />);
    expect(screen.getByRole('img', { name: 'Face-down tile' })).toBeInTheDocument();
  });

  it('is a pressable button when interactive, by click and by keyboard', async () => {
    const onActivate = vi.fn();
    render(<Tile tile={kindId('dragon-red')} interactive selected onActivate={onActivate} />);
    const button = screen.getByRole('button', { name: 'Red Dragon' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it('announces feedback states in text, not only color', () => {
    render(<Tile tile={kindId('bam-1')} state="incorrect" />);
    expect(screen.getByRole('img', { name: 'One of Bamboo (incorrect)' })).toBeInTheDocument();
  });

  it('accepts a custom label', () => {
    render(<Tile tile={kindId('wind-east')} label="Tile 1 of 13: East Wind" />);
    expect(screen.getByRole('img', { name: 'Tile 1 of 13: East Wind' })).toBeInTheDocument();
  });
});
