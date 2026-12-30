/** Learner preferences, shared by the UI and persistence (data-model.md §5). */
import type { RuleSetId } from './ruleSetId';

export type Pace = 'slow' | 'normal' | 'fast';

export interface Settings {
  pace: Pace;
  /** The rules chosen for Practice and for Play (FR-HK-019). Missing: Chinese Classical. */
  ruleSets?: { practice: RuleSetId; play: RuleSetId };
  /** Coaching in Play a Game: off by default (FR-037). */
  coachingInPlay: boolean;
  reducedMotionOverride?: boolean;
}

export const DEFAULT_SETTINGS: Settings = { pace: 'normal', coachingInPlay: false };
