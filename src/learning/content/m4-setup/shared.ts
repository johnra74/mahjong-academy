import type { Question, SetupStepId } from '../types';

/** Seed 30: East is dealt the Autumn Season, and its replacement is the Orchid Flower (a chain). */
export const BONUS_CHAIN_SEED = 30;
/** Every Module 4 table uses this deal, so the learner sees the same tiles throughout. */
export const SEED = BONUS_CHAIN_SEED;

export const setupQ = (
  id: string,
  steps: SetupStepId[],
  hints: string[],
  prompt = 'Put these setup steps in order: what happens next?',
): Question => ({
  id,
  kind: 'setupStep',
  prompt,
  hints,
  seed: SEED,
  steps,
});
