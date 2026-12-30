import { mcq, t } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-what-is-mahjong';
import { lesson as l2 } from './l2-objective-and-players';
import { lesson as l3 } from './l3-the-table';
import { lesson as l4 } from './l4-how-a-game-flows';

export const m1: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4],
  testOut: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm1-t-q1',
        'How many players are in a game of Mahjong?',
        ['One on each side of the table.'],
        ['Three', false, 'Mahjong is played by four players.'],
        ['Four', true, 'Right: four players.'],
        ['Eight', false, 'There are four players, one at each side.'],
      ),
      mcq(
        'm1-t-q2',
        'What is the game played with?',
        ['Small blocks with pictures.'],
        ['144 tiles', true, 'Yes, a full set has 144 tiles.'],
        ['A pack of cards', false, 'Mahjong uses tiles, not cards.'],
        ['A board and counters', false, 'There is no board: just tiles on a table.'],
      ),
      mcq(
        'm1-t-q3',
        'What wins a hand?',
        ['Think of the shape of a complete hand.'],
        ['Being first to make four sets and a pair', true, 'Yes. That is a complete hand.'],
        [
          'Discarding the most tiles',
          false,
          'Everyone discards one tile per turn. You win by completing your hand.',
        ],
        ['Holding the dealer seat', false, 'The dealer does not win automatically.'],
      ),
      mcq(
        'm1-t-q4',
        'Which of these is a pair?',
        ['A pair is two identical tiles.'],
        ['These two', true, 'Yes: two identical tiles.', t('dragon-red', 'dragon-red')],
        [
          'These two',
          false,
          'They are different tiles, so they are not a pair.',
          t('dragon-red', 'dragon-green'),
        ],
        [
          'These three',
          false,
          'Three identical tiles are a set, not a pair.',
          t('dot-4', 'dot-4', 'dot-4'),
        ],
      ),
      mcq(
        'm1-t-q5',
        'Where are new tiles drawn from?',
        ['It is built from all the shuffled tiles.'],
        ['The wall', true, 'Right.'],
        [
          'The discards',
          false,
          'Normally you draw from the wall. Taking a discard is a special move you will learn later.',
        ],
        ['The next player', false, 'You never take tiles from another player’s hand.'],
      ),
      mcq(
        'm1-t-q6',
        'Which seat is the dealer?',
        ['The dealer plays first.'],
        ['South', false, 'The dealer is East.'],
        ['East', true, 'Yes: the dealer always sits East.'],
        ['West', false, 'The dealer is East.'],
      ),
      mcq(
        'm1-t-q7',
        'Who sits on East’s right?',
        ['That player plays next.'],
        ['North', false, 'North is on East’s left.'],
        ['West', false, 'West is opposite East.'],
        ['South', true, 'Yes. South is on East’s right and plays after East.'],
      ),
      mcq(
        'm1-t-q8',
        'How many tiles does each player hold between turns?',
        ['One less than a complete hand of 14.'],
        ['13', true, 'Yes. You draw a 14th and then discard.'],
        ['14', false, 'Only for a moment: you draw a 14th and then discard, back to 13.'],
        ['9', false, 'Each player holds 13 tiles.'],
      ),
      mcq(
        'm1-t-q9',
        'Where do discarded tiles go?',
        ['Everyone should be able to see them.'],
        ['Face up in front of the player who discarded them', true, 'Right.'],
        ['Face down back into the wall', false, 'Discards stay face up on the table.'],
        ['Into the next player’s hand', false, 'Discards go face up on the table.'],
      ),
      mcq(
        'm1-t-q10',
        'The wall runs out and nobody has completed a hand. What happens?',
        ['Can anyone still win?'],
        ['The hand is drawn and a new hand starts', true, 'Yes. Nobody wins a drawn hand.'],
        ['The dealer wins', false, 'Nobody wins: it is a drawn hand.'],
        ['Everyone discards until someone wins', false, 'Play stops when the wall runs out.'],
      ),
    ],
  },
};
