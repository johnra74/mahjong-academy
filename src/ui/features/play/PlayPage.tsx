import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { GameSnapshot } from '@/engine/game/session';
import type { Game } from '@/engine/game/types';
import { RULE_SETS, getRuleSet } from '@/engine/rules/registry';
import type { RuleSetId } from '@/engine/rules/types';
import { RuleSetChoice, shortName } from '@/ui/components/RuleSetChoice';
import { PLAYER_NAME } from '@/ui/features/practice/labels';
import { HUMAN } from '@/ui/features/practice/sessionLogic';
import { useDevFlags, useGameStore, useSettings } from '@/ui/state/contexts';
import { newGame } from './gameLogic';
import { WIND } from './ScoresStrip';

const randomSeed = () => Math.floor(Math.random() * 2 ** 31) + 1;
const LENGTHS: { id: Game['length']; title: string; detail: string }[] = [
  {
    id: 'eastOnly',
    title: 'East round only',
    detail: 'At least 4 hands: about 20 to 40 minutes at normal speed.',
  },
  {
    id: 'full',
    title: 'Full game',
    detail:
      'All four rounds, at least 16 hands: about 1½ to 2½ hours. You can stop between hands and come back.',
  },
];

/** The game table's address for a rule set, keeping dev flags such as ?seed= and ?pace=. */
export function gameHref(search: string, ruleSet: RuleSetId): string {
  const q = new URLSearchParams(search);
  q.set('rules', ruleSet);
  return `/play/game?${q.toString()}`;
}

/**
 * /play: start a full or East-only game under the chosen rules, or resume a game in progress
 * (FR-037, FR-HK-016). Each rule set keeps its own game, listed with its own Resume button
 * (FR-HK-019).
 */
export function PlayPage() {
  const store = useGameStore();
  const flags = useDevFlags();
  const { settings, update } = useSettings();
  const navigate = useNavigate();
  const { search } = useLocation();
  const choice: RuleSetId = settings.ruleSets?.play ?? 'chinese-classical';
  const rules = getRuleSet(choice);
  const [saved] = useState(() =>
    RULE_SETS.flatMap((r) => {
      const s = store.load(r.id);
      return s && s.game.status === 'inProgress' ? [{ ruleSet: r, snap: s }] : [];
    }),
  );
  const replaces = saved.some((x) => x.ruleSet.id === choice);

  const choose = (id: RuleSetId) =>
    update({
      ruleSets: { practice: settings.ruleSets?.practice ?? 'chinese-classical', play: id },
    });
  const start = (length: Game['length']) => {
    store.save(newGame(flags.seed ?? randomSeed(), length, rules));
    void navigate(gameHref(search, choice));
  };

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-4">
      <h1 className="font-display text-3xl font-semibold text-jade-800">Play a Game</h1>
      <p>
        A real game against three computer players: Ming, Lan and Hua. Scores carry from hand to
        hand, and the deal moves round the table. Coaching is off by default, but hints are always
        there. There is no undo in a game.
      </p>
      {saved.map(({ ruleSet, snap }) => (
        <SavedGame
          key={ruleSet.id}
          name={shortName(ruleSet)}
          snap={snap}
          onResume={() => void navigate(gameHref(search, ruleSet.id))}
        />
      ))}
      <section aria-labelledby="new-title" className="space-y-3">
        <h2 id="new-title" className="text-lg font-semibold">
          {saved.length ? 'Or start a new game' : 'Start a new game'}
        </h2>
        <RuleSetChoice value={choice} onChange={choose} />
        <p className="text-sm">
          The new game uses the {shortName(rules)} rules.
          {replaces && ` It replaces your ${shortName(rules)} game in progress.`}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {LENGTHS.map((l) => (
            <li key={l.id} className="space-y-2 rounded-xl bg-ivory-100 p-4">
              <h3 className="font-semibold">{l.title}</h3>
              <p className="text-sm">{l.detail}</p>
              <button
                type="button"
                onClick={() => start(l.id)}
                className="rounded-lg border-2 border-jade-600 bg-white px-4 py-2 font-semibold text-jade-800"
              >
                Start: {l.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function SavedGame({
  name,
  snap,
  onResume,
}: {
  name: string;
  snap: GameSnapshot;
  onResume: () => void;
}) {
  const g = snap.game;
  const id = `resume-${name.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section
      aria-labelledby={id}
      className="space-y-2 rounded-xl border-2 border-jade-600 bg-white p-4"
    >
      <h2 id={id} className="text-lg font-semibold">
        {name} game in progress
      </h2>
      <p className="text-sm">
        {g.length === 'full' ? 'Full game' : 'East round only'}: hand {g.handNumber},{' '}
        {WIND[g.roundWind]} round. Your score: {g.scores[HUMAN].toLocaleString('en-GB')}.{' '}
        {PLAYER_NAME[g.dealer]} {g.dealer === HUMAN ? 'deal' : 'deals'}.
      </p>
      <p className="text-xs text-ink-700">You will start again from the beginning of this hand.</p>
      <button
        type="button"
        onClick={onResume}
        className="rounded-lg bg-jade-700 px-4 py-2 font-semibold text-ivory-50"
      >
        Resume the {name} game
      </button>
    </section>
  );
}
