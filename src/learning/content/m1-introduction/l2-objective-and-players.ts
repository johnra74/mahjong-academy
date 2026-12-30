import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, options, t } from '../helpers';
import type { Lesson } from '../types';

const winningHand = {
  kind: 'tray' as const,
  groups: [
    { label: 'Set', tiles: t('char-2', 'char-3', 'char-4') },
    { label: 'Set', tiles: t('bam-7', 'bam-7', 'bam-7') },
    { label: 'Set', tiles: t('dot-4', 'dot-5', 'dot-6') },
    { label: 'Set', tiles: t('dragon-green', 'dragon-green', 'dragon-green') },
    { label: 'Pair', tiles: t('wind-north', 'wind-north') },
  ],
};

export const lesson: Lesson = {
  id: 'm1-l2-objective-and-players',
  moduleId: 'm1',
  order: 2,
  title: 'The goal and the players',
  objectives: [
    'Know the goal of the game: be the first to complete your hand',
    'Recognise a complete hand at a glance: four sets and a pair',
    'Know that each of the four players has a seat named after a wind',
  ],
  explanation: [
    {
      text: 'The goal of Mahjong is simple: be the first player to turn your {term:hand} into a complete hand. When you do, you win that round and score points.',
    },
    {
      text: 'A complete hand is made of four {term:set|sets} and one {term:pair}. A set is a group of three tiles that belong together, such as three identical tiles or three numbers in a row. A pair is two identical tiles.',
      visual: {
        ...winningHand,
        caption: 'A complete hand: four sets and a pair, 14 tiles in all.',
      },
    },
    {
      text: 'You will learn exactly which groups count as sets in Module 3. For now, just remember the shape: four sets plus a pair.',
    },
    {
      text: 'The four players sit at the four sides of the table. Each seat is named after a direction of the wind: East, South, West and North. This is your {term:seat-wind}.',
      visual: {
        kind: 'table',
        table: {
          highlight: ['winds'],
          seats: { east: { label: 'You' }, south: {}, west: {}, north: {} },
        },
        caption: 'East, South, West and North seats.',
      },
    },
    {
      text: 'The seats may look back to front if you know a compass: South is on East’s right, not its left. Play passes around the table in the order East, South, West, North.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'table',
          table: {
            highlight: ['east'],
            seats: { east: { label: 'You' }, south: {}, west: {}, north: {} },
          },
        },
        caption: 'You sit in the East seat.',
      },
      {
        state: {
          kind: 'table',
          table: {
            highlight: ['south'],
            seats: { east: { label: 'You' }, south: {}, west: {}, north: {} },
          },
        },
        caption: 'South sits on your right. South plays after you.',
      },
      {
        state: {
          kind: 'table',
          table: {
            highlight: ['west'],
            seats: { east: { label: 'You' }, south: {}, west: {}, north: {} },
          },
        },
        caption: 'West sits opposite you.',
      },
      {
        state: {
          kind: 'table',
          table: {
            highlight: ['north'],
            seats: { east: { label: 'You' }, south: {}, west: {}, north: {} },
          },
        },
        caption: 'North sits on your left, and plays just before you.',
      },
      {
        state: winningHand,
        caption: 'Everyone is racing to build a complete hand: four sets and a pair.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'What is a complete hand made of?',
    hints: [
      'Count the groups in the picture of a complete hand.',
      'There are four groups of three and one group of two.',
    ],
    options: options(
      ['Four sets and one pair', true, 'Yes! Four sets of three tiles plus one pair.'],
      [
        'Two sets and two pairs',
        false,
        'Not quite. A complete hand needs four sets and just one pair.',
      ],
      ['Any 14 tiles', false, 'The tiles must form groups: four sets and one pair.'],
    ),
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm1-l2-q1',
        'What is the goal of Mahjong?',
        ['Who wins the round?'],
        [
          'To be first to complete your hand',
          true,
          'Right. The first player to complete a hand wins the round.',
        ],
        [
          'To collect the most tiles',
          false,
          'Everyone holds about the same number of tiles. The goal is to complete your hand first.',
        ],
        [
          'To get rid of all your tiles',
          false,
          'That is the goal in some card games. In Mahjong you complete your hand.',
        ],
      ),
      mcq(
        'm1-l2-q2',
        'How many sets are in a complete hand?',
        ['There is also one pair.'],
        ['Three', false, 'A complete hand has four sets, plus a pair.'],
        ['Four', true, 'Yes: four sets plus one pair.'],
        [
          'Five',
          false,
          'Four sets and one pair: if you counted five, you may have counted the pair as a set.',
        ],
      ),
      mcq(
        'm1-l2-q3',
        'What is a pair?',
        ['It is the smallest group in a complete hand.'],
        [
          'Two identical tiles',
          true,
          'Yes, a pair is two identical tiles.',
          t('wind-north', 'wind-north'),
        ],
        ['Any two tiles', false, 'The two tiles must be identical.', t('wind-north', 'dot-2')],
        [
          'Three identical tiles',
          false,
          'Three identical tiles make a set, not a pair.',
          t('bam-7', 'bam-7', 'bam-7'),
        ],
      ),
      mcq(
        'm1-l2-q4',
        'Which seat sits on East’s right?',
        [
          'It plays straight after East.',
          'Remember: the seats look back to front compared with a compass.',
        ],
        ['West', false, 'West sits opposite East.'],
        ['North', false, 'North sits on East’s left.'],
        ['South', true, 'Yes. South sits on East’s right and plays next.'],
      ),
      mcq(
        'm1-l2-q5',
        'In what order do the players take turns?',
        ['It starts with East.'],
        [
          'East, South, West, North',
          true,
          'Right. Play passes from East to South, West and North, then back to East.',
        ],
        ['East, West, North, South', false, 'After East comes South, the seat on East’s right.'],
        [
          'North, South, East, West',
          false,
          'Play starts with East and goes East, South, West, North.',
        ],
      ),
    ],
  },
  introducesTerms: ['set', 'pair', 'seat-wind'],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR],
};
