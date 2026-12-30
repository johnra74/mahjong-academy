import { useState } from 'react';
import type { Explanation } from '@/coach/explanation';
import { hint } from '@/coach/hint';
import { whyIllegal } from '@/coach/whyIllegal';
import { describeTile } from '@/domain/tiles';
import type { TileId } from '@/domain/tiles';
import { explainIllegal } from '@/engine/game/explainIllegal';
import { legalActions } from '@/engine/game/legalActions';
import type { PracticeSession } from '@/engine/game/session';
import type { GameAction } from '@/engine/game/types';
import type { RuleSet, RuleViolation } from '@/engine/rules/types';
import { TileRack } from '@/ui/components/TileRack';
import { ActionBar } from '@/ui/features/practice/ActionBar';
import { ClaimPrompt } from '@/ui/features/practice/ClaimPrompt';
import { HUMAN, humanDecision } from '@/ui/features/practice/sessionLogic';

const small =
  'rounded-md border border-jade-600 bg-white px-2 py-1 text-xs font-semibold text-jade-800 disabled:opacity-50';

/**
 * The learner's side of a table (practice and games): the claim prompt, the sortable hand rack
 * and the action bar. Every action goes to the engine; a refused one is explained via `say`.
 */
export function PlayerControls({
  session,
  rules,
  act,
  reorder,
  sortHand,
  say,
  undo,
  onRestart,
}: {
  session: PracticeSession;
  rules: RuleSet;
  act: (a: GameAction) => RuleViolation | null;
  reorder: (from: number, to: number) => void;
  sortHand: () => void;
  say: (items: Explanation[]) => void;
  /** Practice only (FR-035); games have no undo. */
  undo?: { onUndo: () => void };
  onRestart?: () => void;
}) {
  const [selected, setSelected] = useState<TileId | null>(null);
  const hand = session.hand;
  const legal = legalActions(hand, HUMAN, rules);
  const decision = humanDecision(hand, rules);
  const held = hand.players[HUMAN].concealed;
  const sel = selected && held.includes(selected) ? selected : null;

  const attempt = (a: GameAction) => {
    const v = act(a);
    if (v) say([whyIllegal(v)]);
    else setSelected(null);
  };
  const discard = () => sel && attempt({ type: 'discard', seat: HUMAN, tile: sel });
  const why = () => {
    const tile = sel ?? held[0];
    const checks: [string, GameAction | null][] = [
      ['Discard a tile', tile ? { type: 'discard', seat: HUMAN, tile } : null],
      ['Declare a win', { type: 'declareWin', seat: HUMAN }],
    ];
    say(
      checks.flatMap(([what, a]) => {
        const v = a && explainIllegal(hand, a, rules);
        return v
          ? [whyIllegal(v)]
          : [{ templateId: 'content.text', params: { text: `${what}: you can do this now.` } }];
      }),
    );
  };
  type ClaimOption = Extract<GameAction, { type: 'claim' | 'pass' }>;
  const claims: ClaimOption[] =
    hand.lastDiscard && decision.some((a) => a.type === 'claim')
      ? decision.filter((a): a is ClaimOption => a.type === 'claim' || a.type === 'pass')
      : [];
  const kongs = legal.filter(
    (a): a is Extract<GameAction, { type: 'declareKong' | 'addToPung' }> =>
      a.type === 'declareKong' || a.type === 'addToPung',
  );
  const humanActed = hand.history.some(
    (a) => a.seat === HUMAN && a.type !== 'draw' && a.type !== 'pass',
  );
  const selIndex = sel ? session.handOrder.indexOf(sel) : -1;

  return (
    <>
      {claims.length > 0 && hand.lastDiscard && (
        <ClaimPrompt
          tile={hand.lastDiscard.tile}
          from={hand.lastDiscard.by}
          options={claims}
          robbing={hand.phase === 'robbingWindow'}
          onChoose={attempt}
        />
      )}
      <section aria-labelledby="hand-title" className="space-y-2 rounded-xl bg-ivory-100 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="hand-title" className="font-semibold">
            Your hand{' '}
            <span className="text-sm font-normal text-ink-700">
              {hand.turn === HUMAN && hand.phase === 'awaitingAction'
                ? '— your turn: select a tile to discard'
                : '— waiting for the other players'}
            </span>
          </h2>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              className={small}
              disabled={selIndex <= 0}
              onClick={() => reorder(selIndex, selIndex - 1)}
            >
              ◀ Move left
            </button>
            <button
              type="button"
              className={small}
              disabled={selIndex < 0 || selIndex >= session.handOrder.length - 1}
              onClick={() => reorder(selIndex, selIndex + 1)}
            >
              Move right ▶
            </button>
            <button type="button" className={small} onClick={sortHand}>
              Sort hand
            </button>
          </div>
        </div>
        <TileRack
          label="Your hand"
          items={session.handOrder.map((t) => ({ key: t, tile: t }))}
          selected={sel ? [sel] : []}
          onSelect={(k) => setSelected((c) => (c === k ? null : (k as TileId)))}
          onReorder={reorder}
        />
        <p className="text-xs text-ink-700">
          Select a tile with a click or Enter. Rearrange by dragging, with Alt + ← / →, or with the
          Move buttons.
        </p>
      </section>
      <ActionBar
        selectedName={sel ? describeTile(sel).nameEn : null}
        onDiscard={discard}
        kongs={kongs}
        onKong={attempt}
        canWin={legal.some((a) => a.type === 'declareWin')}
        onWin={() => attempt({ type: 'declareWin', seat: HUMAN })}
        onHint={() => {
          const h = hint(hand, HUMAN, rules);
          say(
            h
              ? h.why
              : [
                  {
                    templateId: 'content.text',
                    params: { text: 'Nothing to do yet: wait for your turn.' },
                  },
                ],
          );
          if (h?.action.type === 'discard') setSelected(h.action.tile);
        }}
        canUndo={!!undo && session.undoStack.length > 0}
        undoNote={!!undo && session.undoStack.length === 0 && humanActed}
        onUndo={() => undo?.onUndo()}
        {...(onRestart ? { onRestart } : {})}
        onWhy={why}
      />
    </>
  );
}
