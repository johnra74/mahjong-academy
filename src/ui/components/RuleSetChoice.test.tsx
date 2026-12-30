import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RuleSetChoice } from './RuleSetChoice';

describe('RuleSetChoice (T043)', () => {
  it('offers every rule set in a group labelled "Rules"', () => {
    const onChange = vi.fn();
    render(<RuleSetChoice value="chinese-classical" onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Rules' });
    expect(group).toBeEnabled();
    expect(screen.getByRole('radio', { name: 'Chinese Classical' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'Hong Kong' }));
    expect(onChange).toHaveBeenCalledWith('hong-kong');
  });

  it('is disabled with the reason while locked', () => {
    render(<RuleSetChoice value="hong-kong" onChange={() => {}} locked />);
    expect(screen.getByRole('group', { name: 'Rules' })).toBeDisabled();
    expect(screen.getByRole('group', { name: 'Rules' })).toHaveAccessibleDescription(
      'Applies to your next hand',
    );
    expect(screen.getByRole('radio', { name: 'Hong Kong' })).toBeChecked();
  });
});
