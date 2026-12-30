import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, options, t } from '../helpers';
import type { Lesson, TableDemoState } from '../types';

const seats = (
  over: NonNullable<TableDemoState['seats']> = {},
): NonNullable<TableDemoState['seats']> => ({
  east: { label: 'You', hand: 13 },
  south: { hand: 13 },
  west: { hand: 13 },
  north: { hand: 13 },
  ...over,
});

export const lesson: Lesson = {
  id: 'm1-l4-how-a-game-flows',
  moduleId: 'm1',
  order: 4,
  title: 'How a game flows',
  objectives: [
    'Describe one hand from the deal to the end',
    'Know the two ways a hand can end: a win or a drawn hand',
    'Know what it means to complete a hand',
  ],
  explanation: [
    {
      text: 'Play happens in hands. At the start of each hand comes the {term:deal}: every player takes 13 tiles from the {term:wall}. The {term:dealer} takes one extra, 14 in all.',
    },
    {
      text: 'The dealer begins by giving away one tile as a {term:discard}. Then play passes to the right. On your turn you {term:draw} a tile from the wall, decide which tile you need least, and discard it.',
    },
    {
      text: 'Sometimes, instead of drawing from the wall, you may take the tile another player has just discarded. You will learn exactly when in Module 5.',
    },
    {
      text: 'When a player’s tiles form four {term:set|sets} and a {term:pair}, their hand is complete. They show their tiles and call “Mahjong!”. They win the hand and score points.',
    },
    {
      text: 'If the wall runs out before anyone completes a hand, nobody wins. This is a {term:drawn-hand}. The tiles are shuffled and a new hand begins. A full game is made of many hands.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'table', table: { wall: true, dealer: 'east', highlight: ['wall'] } },
        caption: 'The tiles are shuffled face down and built into the wall.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 91 },
            dealer: 'east',
            highlight: ['hands'],
            seats: seats({ east: { label: 'You', hand: 14 } }),
          },
        },
        caption: 'The deal: 13 tiles each, and 14 for the dealer.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 91 },
            dealer: 'east',
            turn: 'east',
            highlight: ['discards'],
            seats: seats({ east: { label: 'You', hand: 13, discards: t('wind-north') } }),
          },
        },
        caption: 'The dealer, East, starts by discarding a tile.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 90 },
            dealer: 'east',
            turn: 'south',
            seats: seats({
              east: { label: 'You', hand: 13, discards: t('wind-north') },
              south: { hand: 13, discards: t('dot-9') },
            }),
          },
        },
        caption: 'South draws a tile from the wall, then discards one.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 52 },
            dealer: 'east',
            turn: 'west',
            seats: seats({
              east: {
                label: 'You',
                hand: 13,
                discards: t('wind-north', 'char-1', 'bam-9', 'dot-2'),
              },
              south: { hand: 13, discards: t('dot-9', 'wind-west', 'char-8') },
              west: { hand: 13, discards: t('dragon-white', 'bam-1', 'dot-5') },
              north: { hand: 13, discards: t('char-9', 'wind-east', 'bam-3') },
            }),
          },
        },
        caption: 'Turns go round and round: East, South, West, North. The wall gets shorter.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set', tiles: t('char-5', 'char-6', 'char-7') },
            { label: 'Set', tiles: t('bam-3', 'bam-3', 'bam-3') },
            { label: 'Set', tiles: t('dot-1', 'dot-2', 'dot-3') },
            { label: 'Set', tiles: t('wind-south', 'wind-south', 'wind-south') },
            { label: 'Pair', tiles: t('dot-8', 'dot-8') },
          ],
        },
        caption: 'West completes four sets and a pair, calls “Mahjong!” and wins the hand.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'What happens first in every hand?',
    hints: ['Before anyone can draw or discard, they need tiles in their hands.'],
    options: options(
      [
        'The deal: everyone takes their starting tiles',
        true,
        'Yes. After the wall is built, the tiles are dealt.',
      ],
      ['Someone calls “Mahjong!”', false, 'That is how a hand ends, not how it starts.'],
      [
        'The dealer discards',
        false,
        'The dealer discards straight after the deal. The deal comes first.',
      ],
    ),
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm1-l4-q1',
        'How many tiles does the dealer have after the deal?',
        ['The dealer gets one more than everyone else.'],
        ['13', false, 'The other players have 13. The dealer has one extra: 14.'],
        ['14', true, 'Right. The dealer starts with 14 and discards first.'],
        ['15', false, 'The dealer has 14: 13 plus one extra.'],
      ),
      mcq(
        'm1-l4-q2',
        'What do you do on a normal turn, in order?',
        ['You finish your turn by giving a tile away.'],
        ['Draw a tile, then discard a tile', true, 'Yes: draw, think, discard.'],
        [
          'Discard a tile, then draw a tile',
          false,
          'You draw first, so you can choose from 14 tiles which one to give away.',
        ],
        ['Draw two tiles', false, 'You draw one tile and then discard one.'],
      ),
      mcq(
        'm1-l4-q3',
        'What does it mean to complete a hand?',
        ['Remember the shape of a winning hand.'],
        [
          'Your tiles form four sets and a pair',
          true,
          'Yes. Then you call “Mahjong!” and win the hand.',
        ],
        [
          'You have discarded all your tiles',
          false,
          'You never run out of tiles. Completing means four sets and a pair.',
        ],
        [
          'You have drawn the last tile',
          false,
          'Drawing the last tile does not win by itself; your tiles must form four sets and a pair.',
        ],
      ),
      mcq(
        'm1-l4-q4',
        'What happens if the wall runs out and nobody has won?',
        ['Nobody can draw any more tiles.'],
        ['The hand is a draw, and a new hand begins', true, 'Right. Nobody wins a drawn hand.'],
        [
          'The player with the most sets wins',
          false,
          'Only a complete hand wins. If nobody completes, the hand is drawn.',
        ],
        [
          'Players keep going with the discards',
          false,
          'Play stops when the wall runs out. The hand is drawn.',
        ],
      ),
      mcq(
        'm1-l4-q5',
        'Who plays after South?',
        ['Play passes to the right: East, South, ...'],
        ['North', false, 'After South comes West.'],
        ['West', true, 'Yes. East, South, West, North.'],
        ['East', false, 'East comes after North.'],
      ),
    ],
  },
  introducesTerms: ['deal', 'draw', 'drawn-hand'],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR],
};
