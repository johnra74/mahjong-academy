import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { TileTray } from './TileTray';
import type { TrayItem } from './TileTray';

function Harness() {
  const [loose, setLoose] = useState<TrayItem[]>([
    { key: 'a', tile: kindId('dot-5') },
    { key: 'b', tile: kindId('bam-2') },
  ]);
  const [placed, setPlaced] = useState<Record<string, TrayItem[]>>({ dots: [], bamboo: [] });
  return (
    <TileTray
      items={loose}
      zones={[
        { id: 'dots', label: 'Dots', items: placed.dots ?? [] },
        { id: 'bamboo', label: 'Bamboo', items: placed.bamboo ?? [] },
      ]}
      onPlace={(key, zone) => {
        const item = loose.find((i) => i.key === key)!;
        setLoose((l) => l.filter((i) => i.key !== key));
        setPlaced((p) => ({ ...p, [zone]: [...(p[zone] ?? []), item] }));
      }}
    />
  );
}

describe('<TileTray> select then place', () => {
  it('works with the keyboard alone', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const tile = screen.getByRole('button', { name: 'Five of Dots' });
    tile.focus();
    await user.keyboard('{Enter}');
    expect(tile).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Picked up Five of Dots/)).toBeInTheDocument();
    // Tab to the next zone buttons: the other tile, then Dots.
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: /Put it in Dots/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Put Five of Dots in Dots.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dots, 1 tile/ })).toBeInTheDocument();
  });

  it('Escape cancels a pick-up', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Two of Bamboo' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Two of Bamboo' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Dots, 0 tiles' })).toBeDisabled();
  });

  it('works with the pointer alone (tap, tap)', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Two of Bamboo' }));
    await user.click(screen.getByRole('button', { name: /Put it in Bamboo/ }));
    const tray = screen.getByRole('list', { name: 'Tiles to place' });
    expect(within(tray).queryByRole('button', { name: 'Two of Bamboo' })).toBeNull();
    expect(screen.getByRole('img', { name: 'Two of Bamboo' })).toBeInTheDocument();
  });
});
