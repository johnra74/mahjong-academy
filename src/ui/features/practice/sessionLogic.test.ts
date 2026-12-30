import { describe, expect, it } from 'vitest';
import { sortTiles } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';
import { legalActions } from '@/engine/game/legalActions';
import type { PracticeSession } from '@/engine/game/session';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import {
  HUMAN,
  humanAct,
  humanDecision,
  newSession,
  nextStep,
  reorder,
  syncOrder,
  undo,
} from './sessionLogic';

/** Runs automatic steps until the learner must decide or the hand ends. */
function runAuto(s: PracticeSession): PracticeSession {
  for (let i = 0; i < 500; i++) {
    const step = nextStep(s, rules);
    if (!step) return s;
    s = step.next;
  }
  throw new Error('no decision reached');
}

describe('practice session flow', () => {
  it('plays whole hands with the learner always discarding the first legal tile', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      let s = newSession(seed, rules, { pace: 'normal', coachingOn: true });
      for (let i = 0; i < 400 && s.hand.phase !== 'ended'; i++) {
        s = runAuto(s);
        if (s.hand.phase === 'ended') break;
        const choices = humanDecision(s.hand, rules);
        expect(choices.length).toBeGreaterThan(0);
        const pass = choices.find((a) => a.type === 'pass');
        const discard = choices.find((a) => a.type === 'discard');
        const r = humanAct(s, (pass ?? discard ?? choices[0]) as never, rules);
        expect(r.ok).toBe(true);
        if (r.ok) s = r.value;
        expect(sortTiles(s.handOrder)).toEqual(sortTiles(s.hand.players[HUMAN].concealed));
      }
      expect(s.hand.phase).toBe('ended');
    }
  });

  it('offers undo after a learner action until a computer acts', () => {
    let s = runAuto(newSession(2, rules, { pace: 'normal', coachingOn: true }));
    // Pass on any claim until it is the learner's turn to discard.
    while (s.hand.turn !== HUMAN || s.hand.phase !== 'awaitingAction') {
      const r = humanAct(s, { type: 'pass', seat: HUMAN }, rules);
      if (!r.ok) throw new Error('could not pass');
      s = runAuto(r.value);
    }
    const discard = legalActions(s.hand, HUMAN, rules).find((a) => a.type === 'discard');
    if (!discard) throw new Error('no discard');
    const before = s.hand;
    const r = humanAct(s, discard, rules);
    if (!r.ok) throw new Error('refused');
    expect(r.value.undoStack).toHaveLength(1);
    expect(undo(r.value).hand).toEqual(before);
    const after = nextStep(r.value, rules);
    expect(after?.next.undoStack).toEqual([]);
  });

  it('refuses illegal actions with a rule', () => {
    const s = newSession(3, rules, { pace: 'normal', coachingOn: true });
    const tile = s.hand.players[HUMAN].concealed[0] as TileId;
    const r = humanAct(s, { type: 'discard', seat: HUMAN, tile }, rules);
    if (s.hand.turn !== HUMAN)
      expect(r.ok ? null : r.violation.ruleId).toBe('CC-TURN-NOT-YOUR-TURN');
  });

  it('keeps the learner’s order and appends new tiles', () => {
    const s = newSession(5, rules, { pace: 'normal', coachingOn: true });
    const order = [...s.handOrder].reverse();
    const h = structuredClone(s.hand);
    const gone = h.players[HUMAN].concealed.shift() as TileId;
    h.players[HUMAN].concealed.push(h.wall.live.pop() as TileId);
    const synced = syncOrder(order, h);
    expect(synced).not.toContain(gone);
    expect(synced.at(-1)).toBe(h.players[HUMAN].concealed.at(-1));
    expect(reorder(['a', 'b', 'c'] as TileId[], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(undo(s)).toBe(s);
  });
});
