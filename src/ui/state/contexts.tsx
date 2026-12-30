/**
 * React contexts the UI reads. The UI layer never imports persistence (research R4): src/app
 * provides these values and does the saving.
 */
import { getRuleSet } from '@/engine/rules/registry';
import type { RuleSet, RuleSetId } from '@/engine/rules/types';
import { createContext, useContext } from 'react';
import type { Settings } from '@/domain/settings';
import type { GameSnapshot, PracticeSession } from '@/engine/game/session';
import type {
  Attempt,
  Curriculum,
  LearnerProgress,
  LessonId,
  ModuleId,
  QuestionId,
} from '@/learning/content/types';

export interface ProgressApi {
  progress: LearnerProgress;
  curriculum: Curriculum;
  /** Dev/E2E flag ?unlock=all: every lesson is at least available. */
  unlockAll: boolean;
  open: (lessonId: LessonId) => void;
  setPosition: (lessonId: LessonId, step: number) => void;
  recordAttempt: (lessonId: LessonId, attempt: Attempt) => void;
  recordTestOut: (moduleId: ModuleId, attempt: Attempt) => void;
  resolveMistake: (lessonId: LessonId, questionId: QuestionId) => void;
  reset: () => void;
}

export interface SettingsApi {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

export type StorageNoticeKind = 'notPersistent' | 'recoveredPartial' | 'reset' | 'saveFailed';

export interface NoticeApi {
  notices: StorageNoticeKind[];
  dismiss: (kind: StorageNoticeKind) => void;
}

export const ProgressContext = createContext<ProgressApi | null>(null);
export const SettingsContext = createContext<SettingsApi | null>(null);
export const NoticeContext = createContext<NoticeApi>({ notices: [], dismiss: () => undefined });

export function useProgress(): ProgressApi {
  const api = useContext(ProgressContext);
  if (!api) throw new Error('useProgress must be used inside ProgressProvider');
  return api;
}

export function useSettings(): SettingsApi {
  const api = useContext(SettingsContext);
  if (!api) throw new Error('useSettings must be used inside SettingsProvider');
  return api;
}

export function useNotices(): NoticeApi {
  return useContext(NoticeContext);
}

/** The saved practice hand (FR-040). Provided by src/app, which owns persistence. */
/** Each rule set's practice hand is saved apart (FR-HK-019). */
export interface PracticeStoreApi {
  load: (ruleSet: RuleSetId) => PracticeSession | null;
  save: (s: PracticeSession) => void;
  clear: (ruleSet: RuleSetId) => void;
}

const memory = new Map<RuleSetId, PracticeSession>();
export const PracticeStoreContext = createContext<PracticeStoreApi>({
  load: (r) => memory.get(r) ?? null,
  save: (s) => void memory.set(s.hand.ruleSetId, s),
  clear: (r) => void memory.delete(r),
});

export function usePracticeStore(): PracticeStoreApi {
  return useContext(PracticeStoreContext);
}

/**
 * The saved games (S-6), one per rule set (FR-HK-019): a snapshot at the start of each hand.
 * Provided by src/app.
 */
export interface GameStoreApi {
  load: (ruleSet: RuleSetId) => GameSnapshot | null;
  save: (s: GameSnapshot) => void;
  clear: (ruleSet: RuleSetId) => void;
}

/** The rule set a saved game is played by: a game saved before feature 002 is Chinese Classical. */
export const gameRuleSet = (s: GameSnapshot): RuleSetId =>
  s.game.ruleSetId ?? s.game.currentHand?.ruleSetId ?? 'chinese-classical';

const gameMemory = new Map<RuleSetId, GameSnapshot>();
export const GameStoreContext = createContext<GameStoreApi>({
  load: (r) => gameMemory.get(r) ?? null,
  save: (s) => void gameMemory.set(gameRuleSet(s), s),
  clear: (r) => void gameMemory.delete(r),
});

export function useGameStore(): GameStoreApi {
  return useContext(GameStoreContext);
}

/**
 * The rule set of the lesson on screen (feature 002): exercises, demonstrations and checks are
 * graded and scored by it, never by the learner's Practice or Play choice. Default Chinese
 * Classical.
 */
export const LessonRulesContext = createContext<RuleSet>(getRuleSet('chinese-classical'));
export function useLessonRules(): RuleSet {
  return useContext(LessonRulesContext);
}

/** Dev and end-to-end flags (quickstart): a fixed seed and instant pace for the practice table. */
export interface UiDevFlags {
  seed?: number;
  pace?: 'instant';
}
export const DevFlagsContext = createContext<UiDevFlags>({});
export function useDevFlags(): UiDevFlags {
  return useContext(DevFlagsContext);
}
