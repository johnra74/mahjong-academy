import { useCallback, useEffect, useState } from 'react';
import type { Pace } from '@/domain/settings';
import { sortTiles } from '@/domain/tiles';
import type { PracticeSession } from '@/engine/game/session';
import type { GameAction } from '@/engine/game/types';
import type { RuleSet, RuleViolation } from '@/engine/rules/types';
import { useDevFlags, usePracticeStore, useSettings } from '@/ui/state/contexts';
import { useOpponentScheduler } from '@/ui/features/table/useOpponentScheduler';
import { humanAct, newSession, reorder, undo } from './sessionLogic';

const randomSeed = () => Math.floor(Math.random() * 2 ** 31) + 1;

/**
 * Owns the practice table's session (T132): deals, runs the computer players on a timer, pauses
 * whenever the learner has a decision (FR-036), keeps undo snapshots (FR-035), and saves after
 * every change so a reload resumes the hand (FR-040).
 */
export function usePracticeSession(rules: RuleSet, { resumeAtOnce = false } = {}) {
  const store = usePracticeStore();
  const flags = useDevFlags();
  const { settings, update } = useSettings();
  const [saved] = useState(() => {
    const s = store.load(rules.id);
    return s && s.hand.phase !== 'ended' ? s : null;
  });
  // After switching rule set, that rule set's own hand resumes without asking (FR-HK-019).
  const [session, setSession] = useState<PracticeSession | null>(() =>
    resumeAtOnce ? saved : null,
  );

  const startNew = useCallback(() => {
    setSession(
      newSession(flags.seed ?? randomSeed(), rules, {
        pace: settings.pace,
        coachingOn: session?.coachingOn ?? true,
      }),
    );
  }, [flags.seed, rules, settings.pace, session?.coachingOn]);
  const resume = useCallback(() => saved && setSession(saved), [saved]);

  // With nothing to resume, deal straight away.
  useEffect(() => {
    if (!saved && !session) startNew();
  }, [saved, session, startNew]);

  useEffect(() => {
    if (session) store.save(session);
  }, [session, store]);

  const pace: Pace | 'instant' = flags.pace ?? settings.pace;
  useOpponentScheduler(session, setSession, rules, pace);

  /** Applies a learner action; returns the broken rule when the engine refuses it. */
  const act = useCallback(
    (action: GameAction): RuleViolation | null => {
      if (!session) return null;
      const r = humanAct(session, action, rules);
      if (!r.ok) return r.violation;
      setSession(r.value);
      return null;
    },
    [session, rules],
  );

  const patch = (p: Partial<PracticeSession>) => setSession((s) => (s ? { ...s, ...p } : s));

  return {
    /** A saved hand is waiting and the learner has not chosen yet. */
    choosing: !session && saved !== null,
    session,
    pace,
    resume,
    startNew,
    act,
    undo: () => setSession((s) => (s ? undo(s) : s)),
    reorder: (from: number, to: number) =>
      setSession((s) => (s ? { ...s, handOrder: reorder(s.handOrder, from, to) } : s)),
    sortHand: () => setSession((s) => (s ? { ...s, handOrder: sortTiles(s.handOrder) } : s)),
    setCoaching: (coachingOn: boolean) => patch({ coachingOn }),
    setPace: (p: Pace) => {
      update({ pace: p });
      patch({ pace: p });
    },
  };
}
