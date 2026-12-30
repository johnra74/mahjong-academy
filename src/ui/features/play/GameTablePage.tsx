import { useMemo, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import type { Explanation } from '@/coach/explanation';
import { coachMoments } from '@/coach/moments';
import { getRuleSet, isRuleSetId } from '@/engine/rules/registry';
import type { RuleSet } from '@/engine/rules/types';
import { CoachPanel } from '@/ui/components/CoachPanel';
import { TableView } from '@/ui/components/TableView';
import { tableFromHand } from '@/ui/components/tableFromHand';
import { PLAYER_NAME, TABLE_LABELS } from '@/ui/features/practice/labels';
import { HUMAN } from '@/ui/features/practice/sessionLogic';
import { PlayerControls } from '@/ui/features/table/PlayerControls';
import { RuleSetChoice, shortName } from '@/ui/components/RuleSetChoice';
import { useDevFlags, useSettings } from '@/ui/state/contexts';
import { BetweenHandsScreen } from './BetweenHandsScreen';
import { FinalStandings } from './FinalStandings';
import { newGame } from './gameLogic';
import { ScoresStrip, WIND } from './ScoresStrip';
import { useGameSession } from './useGameSession';

const randomSeed = () => Math.floor(Math.random() * 2 ** 31) + 1;

/**
 * /play/game: the game table, the between-hands screen and the final standings (FR-037a, FR-038).
 * It plays the game of `?rules=` (or the saved Play choice), one game per rule set (FR-HK-019).
 */
export function GameTablePage() {
  const [params] = useSearchParams();
  const { settings } = useSettings();
  const asked = params.get('rules');
  const id = isRuleSetId(asked) ? asked : (settings.ruleSets?.play ?? 'chinese-classical');
  return <GameTable key={id} rules={getRuleSet(id)} />;
}

function GameTable({ rules }: { rules: RuleSet }) {
  const g = useGameSession(rules);
  const flags = useDevFlags();
  const [notes, setNotes] = useState<{ at: number; items: Explanation[] }>({ at: -1, items: [] });
  const hand = g.table?.hand;
  const moments = useMemo(
    () => (hand && g.coachingOn ? coachMoments(hand, HUMAN, rules) : []),
    [hand, g.coachingOn, rules],
  );

  if (g.missing || !g.game) return <Navigate to="/play" replace />;
  const game = g.game;

  const playAgain = () => g.restart(newGame(flags.seed ?? randomSeed(), game.length, rules));

  let body;
  if (g.ended) {
    body = <BetweenHandsScreen ended={g.ended} game={game} onNext={g.nextHand} />;
  } else if (game.status === 'finished' || !g.table || !hand) {
    body = <FinalStandings game={game} onPlayAgain={playAgain} rulesName={shortName(rules)} />;
  } else {
    const step = hand.history.length;
    const say = (items: Explanation[]) => setNotes({ at: step, items });
    const shown = notes.at === step ? notes.items : [];
    body = (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <TableView
            table={tableFromHand(hand, HUMAN, { labels: TABLE_LABELS })}
            viewHand={<p className="text-xs">Your hand is below the table.</p>}
          />
          <PlayerControls
            session={g.table}
            rules={rules}
            act={g.act}
            reorder={g.reorder}
            sortHand={g.sortHand}
            say={say}
          />
        </div>
        <aside className="space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={g.coachingOn}
              onChange={(e) => g.setCoaching(e.target.checked)}
            />
            Coaching on
          </label>
          <CoachPanel items={[...shown, ...moments]} />
        </aside>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-3 sm:p-4">
      <header className="space-y-2">
        <h1 className="font-display text-2xl font-semibold text-jade-800">
          {game.length === 'full' ? 'Full game' : 'East round'} · {shortName(rules)} rules
        </h1>
        {game.status === 'inProgress' && (
          <RuleSetChoice
            value={rules.id}
            onChange={() => {}}
            locked
            lockedNote="Applies to your next game"
          />
        )}
        {game.status === 'inProgress' && !g.ended && (
          <p className="text-sm">
            {WIND[game.roundWind]} round · Hand {game.handNumber} · Dealer:{' '}
            {PLAYER_NAME[game.dealer]}
          </p>
        )}
        {!g.ended && game.status === 'inProgress' && (
          <ScoresStrip scores={game.scores} dealer={game.dealer} />
        )}
      </header>
      {body}
    </main>
  );
}
