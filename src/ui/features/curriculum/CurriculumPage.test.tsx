import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '@/learning/content/curriculum';
import type { LearnerProgress } from '@/learning/content/types';
import { initialProgress, recordTestOut } from '@/learning/engine/progression';
import { ProgressContext } from '@/ui/state/contexts';
import type { ProgressApi } from '@/ui/state/contexts';
import { CurriculumPage } from './CurriculumPage';

const noop = () => {};
function renderWith(progress: LearnerProgress, unlockAll = false) {
  const api: ProgressApi = {
    progress,
    curriculum: CURRICULUM,
    unlockAll,
    open: noop,
    setPosition: noop,
    recordAttempt: noop,
    recordTestOut: noop,
    resolveMistake: noop,
    reset: noop,
  };
  return render(
    <ProgressContext.Provider value={api}>
      <MemoryRouter>
        <CurriculumPage />
      </MemoryRouter>
    </ProgressContext.Provider>,
  );
}
const section = () => screen.getByRole('region', { name: 'Other rule sets' });

describe('CurriculumPage: the Hong Kong module (T063)', () => {
  it('lists it apart from the core course, locked, with what unlocks it', () => {
    renderWith(initialProgress(CURRICULUM.version));
    const hk = within(section());
    expect(hk.getByRole('heading', { name: /Hong Kong Mahjong/ })).toBeInTheDocument();
    expect(hk.getByText(/Finish Modules 1–6 to unlock, or test out of them/)).toBeInTheDocument();
    expect(hk.queryByRole('link', { name: /Test out/ })).not.toBeInTheDocument();
    // The core list holds the eight core modules only.
    const core = screen.getAllByRole('list')[0]!;
    expect(within(core).queryByText(/Hong Kong/)).not.toBeInTheDocument();
  });

  it('opens once Modules 1–6 are done', () => {
    let p = initialProgress(CURRICULUM.version);
    const pass = { startedAt: 'a', finishedAt: 'b', score: 1, answers: [] };
    for (const id of ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] as const)
      p = recordTestOut(p, id, pass, CURRICULUM);
    renderWith(p);
    const hk = within(section());
    expect(hk.queryByText(/to unlock/)).not.toBeInTheDocument();
    expect(hk.getByRole('link', { name: /Same game, new scoring/ })).toBeInTheDocument();
  });
});
