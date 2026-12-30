import { Link } from 'react-router';
import { standings } from '@/engine/game/game';
import type { Game } from '@/engine/game/types';
import { PLAYER_NAME } from '@/ui/features/practice/labels';
import { HUMAN } from '@/ui/features/practice/sessionLogic';

const fmt = (n: number) => n.toLocaleString('en-GB');
const PLACE = ['1st', '2nd', '3rd', '4th'];

/** The end of a game: players ranked by final score (FR-037a). */
export function FinalStandings({
  game,
  onPlayAgain,
  rulesName,
}: {
  game: Game;
  onPlayAgain: () => void;
  /** The rule set the game was played by, e.g. "Hong Kong". */
  rulesName?: string;
}) {
  const ranked = standings(game);
  const mine = ranked.findIndex((r) => r.seat === HUMAN);
  return (
    <section
      aria-labelledby="final-title"
      className="mx-auto max-w-xl space-y-4 rounded-xl bg-ivory-100 p-4"
    >
      <h2 id="final-title" className="font-display text-2xl font-semibold text-jade-800">
        Final standings
      </h2>
      <p>
        {game.results.length} hands played{rulesName ? ` under the ${rulesName} rules` : ''}.{' '}
        {mine === 0 ? 'You finished first. Congratulations!' : `You finished ${PLACE[mine]}.`}
      </p>
      <ol className="space-y-1">
        {ranked.map((r, i) => (
          <li
            key={r.seat}
            className={`flex justify-between rounded-md px-3 py-2 ${r.seat === HUMAN ? 'bg-jade-700 text-ivory-50' : 'bg-white'}`}
          >
            <span>
              {PLACE[i]}: {PLAYER_NAME[r.seat]}
            </span>
            <span className="font-semibold">{fmt(r.score)}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onPlayAgain}
          className="rounded-lg bg-jade-700 px-4 py-2 font-semibold text-ivory-50"
        >
          Play again
        </button>
        <Link
          to="/"
          className="rounded-lg border-2 border-jade-600 px-4 py-2 font-semibold text-jade-800"
        >
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
