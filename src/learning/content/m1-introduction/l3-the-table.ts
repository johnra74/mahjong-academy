import { mcq, options, t } from '../helpers';
import type { Lesson, TableDemoState } from '../types';

const yourHand = t(
  'char-3',
  'char-4',
  'char-5',
  'bam-2',
  'bam-2',
  'bam-8',
  'dot-1',
  'dot-2',
  'dot-3',
  'dot-7',
  'wind-west',
  'dragon-white',
  'dragon-white',
);

const base = (highlight: NonNullable<TableDemoState['highlight']>): TableDemoState => ({
  wall: { remaining: 80 },
  dealer: 'east',
  highlight,
  seats: {
    east: { label: 'You', hand: yourHand, discards: t('wind-north', 'char-9') },
    south: { hand: 10, discards: t('dot-9', 'bam-1'), melds: [t('bam-4', 'bam-5', 'bam-6')] },
    west: { hand: 13, discards: t('dragon-red', 'char-1') },
    north: { hand: 13, discards: t('wind-south') },
  },
});

export const lesson: Lesson = {
  id: 'm1-l3-the-table',
  moduleId: 'm1',
  order: 3,
  title: 'A tour of the table',
  objectives: [
    'Point out the wall, the hands and the discards on a Mahjong table',
    'Know what an exposed set is',
    'Know who the dealer is',
  ],
  explanation: [
    {
      text: 'Before play starts, the tiles are shuffled face down and stacked into a square called the {term:wall}. Players take new tiles from the wall, one at a time.',
      visual: {
        kind: 'table',
        table: base(['wall']),
        caption: 'The wall sits in the middle of the table.',
      },
    },
    {
      text: 'Each player keeps a {term:hand} of 13 tiles standing up, faces turned towards themselves. You can see your own tiles but not anyone else’s.',
      visual: {
        kind: 'table',
        table: base(['hands']),
        caption: 'Your hand is face up for you; the others see only the backs.',
      },
    },
    {
      text: 'A tile you give away is called a {term:discard}. Discards are placed face up in front of you, so everyone can see them.',
      visual: {
        kind: 'table',
        table: base(['discards']),
        caption: 'Each player’s discards are in front of them.',
      },
    },
    {
      text: 'Sometimes a player shows a finished set face up on the table. This is an {term:exposed-set}. You will learn when and why to do this in Module 5.',
      visual: {
        kind: 'table',
        table: base(['melds']),
        caption: 'South has an exposed set: 4, 5 and 6 of Bamboo.',
      },
    },
    {
      text: 'One player is the {term:dealer}. The dealer always sits in the East seat and starts the play. You will learn how the dealer is chosen in Module 4.',
      visual: {
        kind: 'table',
        table: base(['dealer']),
        caption: 'The dealer marker is next to East.',
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'table', table: base(['wall']) },
        caption: 'This is the wall: the tiles still to be drawn.',
      },
      {
        state: { kind: 'table', table: base(['hands']) },
        caption: 'These are the players’ hands. Yours is at the bottom.',
      },
      {
        state: { kind: 'table', table: base(['discards']) },
        caption: 'These are the discards, face up for everyone to see.',
      },
      {
        state: { kind: 'table', table: base(['melds']) },
        caption: 'This is an exposed set, shown face up by South.',
      },
      {
        state: { kind: 'table', table: base(['dealer']) },
        caption: 'And this is the dealer, in the East seat.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'Which part of the table is the wall?',
    hints: ['Players draw new tiles from it.', 'It is in the middle of the table.'],
    visual: { kind: 'table', table: base([]) },
    options: options(
      [
        'The square of face-down tiles in the middle',
        true,
        'Yes! That is the wall. New tiles are drawn from it.',
      ],
      [
        'The face-up tiles in front of each player',
        false,
        'Those are the discards, the tiles players have given away.',
      ],
      ['The tiles you hold', false, 'Those are your hand.'],
    ),
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm1-l3-q1',
        'Where do you take new tiles from?',
        ['It is built at the start of play from all the shuffled tiles.'],
        ['The wall', true, 'Right. New tiles come from the wall.'],
        [
          'Another player’s hand',
          false,
          'You never take tiles from someone’s hand. New tiles come from the wall.',
        ],
        ['The box', false, 'All the tiles are built into the wall before play begins.'],
      ),
      mcq(
        'm1-l3-q2',
        'What is a discard?',
        ['It happens at the end of your turn.'],
        [
          'A tile you give away, placed face up',
          true,
          'Yes. Discards are face up so everyone can see them.',
        ],
        [
          'A tile you keep hidden',
          false,
          'Hidden tiles are in your hand. A discard is a tile you give away.',
        ],
        ['A tile from the wall', false, 'Tiles from the wall are drawn, not discarded.'],
      ),
      mcq(
        'm1-l3-q3',
        'How many tiles does each player normally hold?',
        ['It is one less than the 14 tiles of a complete hand.'],
        ['10', false, 'Each player holds 13 tiles, then 14 for a moment after drawing.'],
        ['13', true, 'Yes, 13 tiles. You draw a 14th, then discard one.'],
        ['16', false, 'In Chinese Classical Mahjong each player holds 13 tiles.'],
      ),
      mcq(
        'm1-l3-q4',
        'Which seat does the dealer sit in?',
        ['The dealer starts the play.'],
        ['North', false, 'The dealer is always East.'],
        ['East', true, 'Right: the dealer always sits in the East seat.'],
        ['Any seat', false, 'Whoever deals takes the East seat.'],
      ),
      mcq(
        'm1-l3-q5',
        'What is an exposed set?',
        ['"Exposed" means shown.'],
        [
          'A finished set shown face up on the table',
          true,
          'Yes. Everyone can see an exposed set.',
        ],
        ['A tile that fell over', false, 'An exposed set is a group of tiles shown on purpose.'],
        ['The tiles in the wall', false, 'The wall is face down. An exposed set is shown face up.'],
      ),
    ],
  },
  introducesTerms: ['wall', 'discard', 'exposed-set', 'dealer'],
  ruleRefs: [],
};
