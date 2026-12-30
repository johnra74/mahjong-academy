import type { HandState } from '@/engine/game/types';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { RuleSet } from '@/engine/rules/types';
import { Link } from 'react-router';
import { HandBreakdown } from '@/ui/components/HandBreakdown';
import { ScoreBreakdownView } from '@/ui/components/ScoreBreakdownView';
import { SettlementView } from '@/ui/components/SettlementView';
import { SEAT_LABEL } from './labels';
import { HUMAN } from './sessionLogic';

/** How the hand ended (T135): the winner, how they won and their hand split into sets. */
export function HandOutcomePanel({
  hand,
  rules,
  onPlayAgain,
}: {
  hand: HandState;
  rules: RuleSet;
  onPlayAgain: () => void;
}) {
  const o = hand.outcome;
  let body;
  if (o?.type === 'win') {
    const w = hand.players[o.winner];
    const how =
      o.by === 'selfDraw'
        ? 'by drawing the winning tile from the wall (self-draw)'
        : o.by === 'robbingKong'
          ? `by robbing the Kong of ${o.from ? SEAT_LABEL[o.from] : 'another player'}`
          : `by claiming the discard of ${o.from ? SEAT_LABEL[o.from] : 'another player'}`;
    const split = analyzeHand({ concealed: w.concealed, melds: w.melds }, rules).decompositions[0];
    body = (
      <>
        <p className="text-lg font-semibold">
          {o.winner === HUMAN ? 'You won! ' : `${SEAT_LABEL[o.winner]} won `}
          {how}.
        </p>
        {split && <HandBreakdown decomposition={split} label="The winning hand" />}
      </>
    );
  } else {
    body = (
      <p className="text-lg font-semibold">
        The wall ran out before anyone completed a hand, so this hand is a draw. Nobody wins.
      </p>
    );
  }
  return (
    <section
      aria-labelledby="outcome-title"
      className="space-y-4 rounded-xl border-2 border-jade-600 bg-ivory-50 p-4"
    >
      <h2 id="outcome-title" className="font-display text-xl font-semibold text-jade-800">
        Hand over
      </h2>
      {body}
      {o?.type === 'win' && o.breakdown && o.settlement && (
        <div className="grid gap-3 md:grid-cols-2">
          <ScoreBreakdownView score={o.breakdown} label="The winner’s score" />
          <SettlementView
            settlement={o.settlement}
            dealer={hand.dealer}
            names={SEAT_LABEL}
            unit={rules.scoringUnit}
            win={{ by: o.by, ...(o.from ? { from: o.from } : {}) }}
          />
        </div>
      )}
      {o?.type === 'win' && (
        <p className="text-xs text-ink-700">
          Practice scores are only shown, not kept.{' '}
          {rules.scoringUnit === 'faan' ? (
            <>
              The{' '}
              <Link to="/rules/hong-kong#HK-FAAN-COUNTING" className="underline">
                Hong Kong Rules Reference
              </Link>{' '}
              explains every faan pattern.
            </>
          ) : (
            <>
              <Link to="/learn" className="underline">
                Module 8
              </Link>{' '}
              explains how scoring works.
            </>
          )}
        </p>
      )}
      <button
        type="button"
        onClick={onPlayAgain}
        className="rounded-lg border-2 border-jade-700 bg-jade-700 px-4 py-2 font-semibold text-ivory-50 hover:bg-jade-800"
      >
        Play another hand
      </button>
    </section>
  );
}
