import { useCallback, useEffect, useState } from 'react';
import type { Pace } from '@/domain/settings';
import { sortTiles } from '@/domain/tiles';
import type { GameSnapshot, PracticeSession } from '@/engine/game/session';
import type { GameAction, HandState } from '@/engine/game/types';
import type { RuleSet, RuleViolation } from '@/engine/rules/types';
import { humanAct, reorder } from '@/ui/features/practice/sessionLogic';
import { useOpponentScheduler } from '@/ui/features/table/useOpponentScheduler';
import { useDevFlags, useGameStore, useSettings } from '@/ui/state/contexts';
import { afterHand, snapshotOf, tableOf } from './gameLogic';

interface State {
  /** The game as at the start of the hand on the table (or, between hands, of the next one). */
  snap: GameSnapshot;
  table: PracticeSession | null;
  /** The hand that just ended, shown on the between-hands screen. */
  ended: HandState | null;
}

/**
 * Owns a game (T160): runs the hand on the table with the shared opponent scheduler, with no undo
 * and coaching taken from Settings.coachingInPlay (default off). When a hand ends it applies the
 * result and deals the next hand at once, and saves the game: every save is the start of a hand
 * (S-6), so a reload resumes there with the totals intact.
 */
export function useGameSession(rules: RuleSet) {
  const store = useGameStore();
  const flags = useDevFlags();
  const { settings, update } = useSettings();
  const pace: Pace | 'instant' = flags.pace ?? settings.pace;
  const [state, setState] = useState<State | null>(() => {
    const snap = store.load(rules.id);
    return snap ? { snap, table: tableOf(snap, settings.pace), ended: null } : null;
  });

  // Save at the start of every hand: whenever the snapshot changes.
  const snap = state?.snap;
  useEffect(() => {
    if (snap) store.save(snap);
  }, [snap, store]);

  /** Moves the hand on; when it ends, settles it and deals the next one. */
  const advance = useCallback(
    (table: PracticeSession) =>
      setState((s) => {
        if (!s) return s;
        if (table.hand.phase !== 'ended') return { ...s, table };
        return {
          snap: snapshotOf(afterHand(s.snap.game, table.hand, rules)),
          table: null,
          ended: table.hand,
        };
      }),
    [rules],
  );

  useOpponentScheduler(state?.table ?? null, advance, rules, pace);

  const act = useCallback(
    (action: GameAction): RuleViolation | null => {
      if (!state?.table) return null;
      const r = humanAct(state.table, action, rules);
      if (!r.ok) return r.violation;
      advance({ ...r.value, undoStack: [] });
      return null;
    },
    [state, rules, advance],
  );

  const patchTable = (f: (t: PracticeSession) => PracticeSession) =>
    setState((s) => (s?.table ? { ...s, table: f(s.table) } : s));

  return {
    /** No saved game: the page sends the learner to /play. */
    missing: state === null,
    game: state?.snap.game ?? null,
    table: state?.table ?? null,
    ended: state?.ended ?? null,
    pace,
    coachingOn: settings.coachingInPlay,
    setCoaching: (on: boolean) => update({ coachingInPlay: on }),
    act,
    /** Replaces the game with a new one. */
    restart: (next: GameSnapshot) =>
      setState({ snap: next, table: tableOf(next, settings.pace), ended: null }),
    /** From the between-hands screen to the next hand's table. */
    nextHand: () =>
      setState((s) => (s ? { ...s, table: tableOf(s.snap, settings.pace), ended: null } : s)),
    reorder: (from: number, to: number) =>
      patchTable((t) => ({ ...t, handOrder: reorder(t.handOrder, from, to) })),
    sortHand: () => patchTable((t) => ({ ...t, handOrder: sortTiles(t.handOrder) })),
  };
}
