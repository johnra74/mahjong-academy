import { useEffect } from 'react';
import type { Pace } from '@/domain/settings';
import type { PracticeSession } from '@/engine/game/session';
import type { RuleSet } from '@/engine/rules/types';
import { PACE_MS, nextStep } from '@/ui/features/practice/sessionLogic';

/**
 * Runs the computer players on a timer (shared by the practice and game tables): after each
 * change it takes the next automatic step, waiting the pace's time for a draw or a discard, and
 * stops whenever the learner has a decision (FR-036) or the hand is over.
 */
export function useOpponentScheduler(
  session: PracticeSession | null,
  setSession: (s: PracticeSession) => void,
  rules: RuleSet,
  pace: Pace | 'instant',
): void {
  useEffect(() => {
    if (!session) return;
    const step = nextStep(session, rules);
    if (!step) return;
    const ms = step.delay === 'none' ? 0 : PACE_MS[pace][step.delay];
    const id = setTimeout(() => setSession(step.next), ms);
    return () => clearTimeout(id);
  }, [session, setSession, rules, pace]);
}
