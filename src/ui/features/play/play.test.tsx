import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { finishHand } from '@/engine/game/game';
import { playOut } from '@/engine/game/playOut';
import type { GameSnapshot } from '@/engine/game/session';
import type { Game } from '@/engine/game/types';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import { DEFAULT_SETTINGS } from '@/domain/settings';
import type { RuleSetId } from '@/engine/rules/types';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { GameStoreContext, SettingsContext, gameRuleSet } from '@/ui/state/contexts';
import type { GameStoreApi } from '@/ui/state/contexts';
import { BetweenHandsScreen } from './BetweenHandsScreen';
import { FinalStandings } from './FinalStandings';
import { GameTablePage } from './GameTablePage';
import { afterHand, newGame, snapshotOf, tableOf } from './gameLogic';
import { PlayPage } from './PlayPage';

/** One saved game per rule set; `snap` is the last one saved. */
function memoryStore(...initial: GameSnapshot[]): GameStoreApi & { snap: GameSnapshot | null } {
  const games = new Map<RuleSetId, GameSnapshot>(initial.map((x) => [gameRuleSet(x), x]));
  const s = {
    snap: initial[0] ?? null,
    load: (r: RuleSetId) => games.get(r) ?? null,
    save: (x: GameSnapshot) => {
      s.snap = x;
      games.set(gameRuleSet(x), x);
    },
    clear: (r: RuleSetId) => void games.delete(r),
  };
  return s;
}

function renderAt(path: string, store: GameStoreApi, play: RuleSetId = 'chinese-classical') {
  const settings = {
    settings: { ...DEFAULT_SETTINGS, ruleSets: { practice: 'chinese-classical' as const, play } },
    update: () => {},
  };
  return render(
    <SettingsContext.Provider value={settings}>
      <GameStoreContext.Provider value={store}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/play" element={<PlayPage />} />
            <Route path="/play/game" element={<GameTablePage />} />
          </Routes>
        </MemoryRouter>
      </GameStoreContext.Provider>
    </SettingsContext.Provider>,
  );
}

/** Plays hands until one is won (or `n` hands), returning the hand and the game after it. */
function playUntilWin(seed: number) {
  let game = newGame(seed, 'full', rules).game;
  for (;;) {
    const ended = playOut(game.currentHand as NonNullable<Game['currentHand']>, rules);
    const after = afterHand(game, ended, rules);
    if (ended.outcome?.type === 'win') return { ended, after, before: game };
    game = after;
  }
}

describe('game logic (T160)', () => {
  it('starts a game at its first hand with the learner’s tiles in order', () => {
    const snap = newGame(5, 'eastOnly', rules);
    expect(snap.game.handNumber).toBe(1);
    expect(snap.handOrder).toEqual(snap.game.currentHand?.players.south.concealed);
    const table = tableOf(snap, 'normal');
    expect(table?.undoStack).toEqual([]);
    expect(
      tableOf(snapshotOf({ ...snap.game, currentHand: undefined } as unknown as Game), 'fast'),
    ).toBeNull();
  });

  it('applies a finished hand and deals the next', () => {
    const { ended, after, before } = playUntilWin(3);
    expect(after.handNumber).toBe(before.handNumber + 1);
    expect(after.currentHand?.history).toEqual([]);
    expect(after.scores).toEqual(finishHand({ ...before, currentHand: ended }, rules).scores);
  });
});

describe('play pages (T161, T162)', () => {
  it('offers both game lengths, starts a game and saves it', () => {
    const store = memoryStore();
    renderAt('/play', store);
    expect(screen.queryByRole('heading', { name: /game in progress/ })).toBeNull();
    expect(screen.getByText(/at least 16 hands/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start: East round only' }));
    expect(store.snap?.game.length).toBe('eastOnly');
    expect(
      screen.getByRole('heading', { name: 'East round · Chinese Classical rules' }),
    ).toBeInTheDocument();
    expect(store.snap?.game.ruleSetId).toBe('chinese-classical');
    expect(screen.getByText('Applies to your next game')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Hong Kong' })).toBeDisabled();
    expect(screen.getByText(/East round · Hand 1 · Dealer: Ming/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Running scores' })).toHaveTextContent('2,000');
    // No undo in a game, and coaching is off by default.
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Restart' })).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Coaching on' })).not.toBeChecked();
  });

  it('offers to resume a saved game', () => {
    renderAt('/play', memoryStore(newGame(9, 'full', rules)));
    expect(
      screen.getByRole('heading', { name: 'Chinese Classical game in progress' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Full game: hand 1, East round/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resume the Chinese Classical game' }));
    expect(
      screen.getByRole('heading', { name: 'Full game · Chinese Classical rules' }),
    ).toBeInTheDocument();
  });

  it('starts a Hong Kong game with totals from 0, kept apart from the Chinese Classical one (T068)', () => {
    const store = memoryStore(newGame(9, 'full', rules));
    renderAt('/play', store, 'hong-kong');
    expect(screen.getByRole('radio', { name: 'Hong Kong' })).toBeChecked();
    expect(screen.getByText(/The new game uses the Hong Kong rules\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start: East round only' }));
    expect(store.snap?.game.ruleSetId).toBe('hong-kong');
    expect(
      screen.getByRole('heading', { name: 'East round · Hong Kong rules' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Running scores' })).toHaveTextContent(/Ming.*0/);
    expect(store.load('chinese-classical')?.game.length).toBe('full');
  });

  it('lists a saved game for each rule set, each with its own Resume button (T068)', () => {
    renderAt('/play', memoryStore(newGame(9, 'full', rules), newGame(4, 'eastOnly', hongKong)));
    expect(screen.getByRole('heading', { name: 'Hong Kong game in progress' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resume the Hong Kong game' }));
    expect(
      screen.getByRole('heading', { name: 'East round · Hong Kong rules' }),
    ).toBeInTheDocument();
  });

  it('sends /play/game to /play when there is no game', () => {
    renderAt('/play/game', memoryStore());
    expect(screen.getByRole('heading', { name: 'Play a Game' })).toBeInTheDocument();
  });

  it('shows the result, totals and next dealer between hands', () => {
    const { ended, after } = playUntilWin(3);
    render(
      <MemoryRouter>
        <BetweenHandsScreen ended={ended} game={after} onNext={() => {}} />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/won (by self-draw|on a discard|by robbing a Kong)/),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'The winner’s score' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Totals after this hand' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Next: hand ${after.handNumber}`))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next hand' })).toBeInTheDocument();
  });

  it('shows a Hong Kong win in faan, with the half-shooter payments (T069)', () => {
    let game = newGame(11, 'eastOnly', hongKong).game;
    for (let i = 0; i < 40; i++) {
      const ended = playOut(game.currentHand as NonNullable<Game['currentHand']>, hongKong);
      const after = afterHand(game, ended, hongKong);
      const o = ended.outcome;
      if (o?.type === 'win' && o.settlement) {
        const { unmount } = render(
          <MemoryRouter>
            <BetweenHandsScreen ended={ended} game={after} onNext={() => {}} />
          </MemoryRouter>,
        );
        expect(screen.getByRole('region', { name: 'The winner’s score' })).toHaveTextContent(
          /faan/,
        );
        // Totals start at 0, so each total is this hand's change plus the earlier ones.
        const sum = Object.values(after.scores).reduce((a, b) => a + b, 0);
        expect(sum).toBe(0);
        if (o.by !== 'selfDraw') {
          const from = o.settlement.payments.find((p) => p.from === o.from)?.amount ?? 0;
          const others = o.settlement.payments.filter((p) => p.from !== o.from);
          expect(others.every((p) => p.amount * 2 === from)).toBe(true);
        }
        unmount();
        return;
      }
      game = after;
      if (game.status === 'finished') break;
    }
    throw new Error('no Hong Kong win in the seeded game');
  });

  it('names the rule set in the final standings (T069)', () => {
    const { after } = playUntilWin(3);
    render(
      <MemoryRouter>
        <FinalStandings
          game={{ ...after, status: 'finished' }}
          onPlayAgain={() => {}}
          rulesName="Hong Kong"
        />
      </MemoryRouter>,
    );
    expect(screen.getByText(/hands played under the Hong Kong rules\./)).toBeInTheDocument();
  });

  it('explains a drawn hand and the end of the game', () => {
    const { before } = playUntilWin(3);
    const hand = before.currentHand as NonNullable<Game['currentHand']>;
    const drawn = {
      ...hand,
      phase: 'ended' as const,
      outcome: { type: 'draw' as const, reason: 'wallExhausted' as const },
    };
    const last = { ...afterHand(before, drawn, rules), status: 'finished' as const };
    render(
      <MemoryRouter>
        <BetweenHandsScreen ended={drawn} game={last} onNext={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/A drawn hand/)).toBeInTheDocument();
    expect(screen.getByText('That was the last hand of the game.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'See the final standings' })).toBeInTheDocument();
  });

  it('ranks the players at the end', () => {
    const game = {
      ...newGame(1, 'eastOnly', rules).game,
      scores: { east: 1900, south: 2300, west: 1800, north: 2000 },
    };
    let again = 0;
    render(
      <MemoryRouter>
        <FinalStandings game={game} onPlayAgain={() => again++} />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      '1st: You2,300',
      '2nd: Hua2,000',
      '3rd: Ming1,900',
      '4th: Lan1,800',
    ]);
    expect(screen.getByText(/You finished first/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(again).toBe(1);
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/');
  });
});
