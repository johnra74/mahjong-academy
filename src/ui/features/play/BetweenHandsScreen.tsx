import type { Game, HandState } from '@/engine/game/types';
import { ScoreBreakdownView } from '@/ui/components/ScoreBreakdownView';
import { SettlementView } from '@/ui/components/SettlementView';
import { PLAYER_NAME } from '@/ui/features/practice/labels';
import { HUMAN } from '@/ui/features/practice/sessionLogic';
import { ScoresStrip, WIND } from './ScoresStrip';

const HOW = {
  selfDraw: 'by self-draw',
  discard: 'on a discard',
  robbingKong: 'by robbing a Kong',
} as const;

/**
 * Between hands (FR-037a): what happened, the score and payments, the updated totals, and who
 * deals next in which round. `game` is already the game after this hand.
 */
export function BetweenHandsScreen({
  ended,
  game,
  onNext,
}: {
  ended: HandState;
  game: Game;
  onNext: () => void;
}) {
  const o = ended.outcome;
  const finished = game.status === 'finished';
  const stays = game.dealer === ended.dealer && !finished;
  return (
    <section aria-labelledby="between-title" className="space-y-4 rounded-xl bg-ivory-100 p-4">
      <h2 id="between-title" className="font-display text-xl font-semibold text-jade-800">
        Hand over
      </h2>
      {o?.type === 'win' ? (
        <p className="text-lg font-semibold">
          {o.winner === HUMAN ? 'You won' : `${PLAYER_NAME[o.winner]} won`} {HOW[o.by]}
          {o.from ? `, from ${PLAYER_NAME[o.from]}` : ''}.
        </p>
      ) : (
        <p className="text-lg font-semibold">
          A drawn hand: the wall ran out before anyone won. Nobody scores.
        </p>
      )}
      {o?.type === 'win' && o.breakdown && o.settlement && (
        <div className="grid gap-3 md:grid-cols-2">
          <ScoreBreakdownView score={o.breakdown} label="The winner’s score" />
          <SettlementView settlement={o.settlement} dealer={ended.dealer} names={PLAYER_NAME} />
        </div>
      )}
      <ScoresStrip
        scores={game.scores}
        dealer={finished ? ended.dealer : game.dealer}
        label="Totals after this hand"
        {...(o?.type === 'win' && o.settlement ? { change: o.settlement.deltas } : {})}
      />
      {finished ? (
        <p>That was the last hand of the game.</p>
      ) : (
        <p>
          Next: hand {game.handNumber}, {WIND[game.roundWind]} round.{' '}
          {stays
            ? `${PLAYER_NAME[game.dealer]} keeps the deal${o?.type === 'draw' ? ' after a draw' : ' after winning'}.`
            : `The deal passes to ${PLAYER_NAME[game.dealer]}, who is now East.`}
          {game.roundWind !== ended.roundWind && ` The round wind is now ${WIND[game.roundWind]}.`}
        </p>
      )}
      <button
        type="button"
        onClick={onNext}
        className="rounded-lg bg-jade-700 px-4 py-2 font-semibold text-ivory-50"
      >
        {finished ? 'See the final standings' : 'Next hand'}
      </button>
    </section>
  );
}
