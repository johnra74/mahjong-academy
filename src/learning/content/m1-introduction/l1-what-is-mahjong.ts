import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, options, t } from '../helpers';
import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'm1-l1-what-is-mahjong',
  moduleId: 'm1',
  order: 1,
  title: 'What is Mahjong?',
  objectives: [
    'Say in one sentence what Mahjong is',
    'Know that Mahjong is played with tiles, not cards',
    'Know which style of Mahjong this course teaches',
  ],
  explanation: [
    {
      text: 'Mahjong is a game for four players that began in China in the 1800s. Instead of cards, it is played with small blocks called {term:tile|tiles}. A full set has 144 of them.',
      visual: {
        kind: 'tray',
        groups: [
          { tiles: t('char-1', 'bam-5', 'dot-9', 'wind-east', 'dragon-red', 'flower-plum') },
        ],
        caption: 'A few of the 144 tiles. You will meet every one of them in Module 2.',
      },
    },
    {
      text: 'If you have played rummy, Mahjong will feel familiar. Each player holds a {term:hand} of tiles. On your turn you take one tile and give one tile away, slowly improving your hand until it is complete.',
    },
    {
      text: 'There are several styles of Mahjong around the world. They share the same idea, but their rules differ. This course teaches one style, Chinese Classical Mahjong, and keeps to its rules from start to finish.',
    },
    {
      text: 'Don’t worry about remembering everything now. Each lesson is short, introduces only a few new ideas, and lets you try them with real tiles straight away.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'table', table: { wall: true } },
        caption: 'Mahjong is played at a square table.',
      },
      {
        state: {
          kind: 'table',
          table: { wall: true, seats: { east: { label: 'You' }, south: {}, west: {}, north: {} } },
        },
        caption: 'Four players sit around it, one on each side.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: true,
            highlight: ['hands'],
            seats: {
              east: {
                label: 'You',
                hand: t(
                  'char-1',
                  'char-2',
                  'char-3',
                  'bam-5',
                  'bam-5',
                  'dot-7',
                  'dot-8',
                  'dot-9',
                  'wind-east',
                  'wind-east',
                  'wind-east',
                  'dragon-red',
                  'dragon-red',
                ),
              },
              south: { hand: 13 },
              west: { hand: 13 },
              north: { hand: 13 },
            },
          },
        },
        caption: 'Each player holds a hand of tiles. Only you can see the faces of your own tiles.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Taken', tiles: t('dot-6'), highlight: true },
            { label: 'Given away', tiles: t('dragon-red') },
          ],
        },
        caption: 'On every turn you take one tile and give one away, trying to improve your hand.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'What is Mahjong played with?',
    hints: [
      'Look at the pictures in this lesson: what are the players holding?',
      'They are small blocks with pictures on them.',
    ],
    options: options(
      [
        'Playing cards',
        false,
        'Not quite. Mahjong is like some card games, but it uses tiles instead of cards.',
      ],
      ['Tiles', true, 'Yes! Mahjong is played with 144 tiles.'],
      [
        'Dice only',
        false,
        'Dice are sometimes used when setting up, but the game itself is played with tiles.',
      ],
    ),
    successText: 'Well done. Next you will find out how to win.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm1-l1-q1',
        'How many players does a game of Mahjong have?',
        ['Think of the four sides of the table.'],
        ['Two', false, 'Mahjong is played by four players, one on each side of the table.'],
        ['Four', true, 'Right: four players, one on each side.'],
        ['Six', false, 'A Mahjong table has four sides and four players.'],
      ),
      mcq(
        'm1-l1-q2',
        'How many tiles are in a full Mahjong set?',
        ['It is more than 100.', 'It is 4 × 36.'],
        ['52', false, 'That is a pack of playing cards. A Mahjong set has 144 tiles.'],
        [
          '108',
          false,
          'Close: 108 is the number of suit tiles. The full set, with the others, has 144.',
        ],
        ['144', true, 'Yes, 144 tiles in a full set.'],
      ),
      mcq(
        'm1-l1-q3',
        'What do you do on a normal turn?',
        ['You do two things: one tile comes in, one goes out.'],
        [
          'Take one tile and give one tile away',
          true,
          'Exactly. Your hand stays the same size but slowly improves.',
        ],
        [
          'Take as many tiles as you like',
          false,
          'You take just one tile, and then give one away.',
        ],
        [
          'Give all your tiles to the next player',
          false,
          'No, you keep your hand. You swap only one tile each turn.',
        ],
      ),
      mcq(
        'm1-l1-q4',
        'Which style of Mahjong does this course teach?',
        ['It is named in this lesson’s explanation.'],
        [
          'A mixture of every style',
          false,
          'Mixing styles causes confusion. This course keeps to one style.',
        ],
        ['Chinese Classical Mahjong', true, 'Yes. Every lesson follows Chinese Classical rules.'],
        [
          'A computer-only version',
          false,
          'You learn on a computer, but the rules are the traditional Chinese Classical ones.',
        ],
      ),
      mcq(
        'm1-l1-q5',
        'Which card game is Mahjong a little like?',
        ['In it, players collect sets of matching cards.'],
        ['Rummy', true, 'Yes. Like rummy, you collect sets, but with tiles.'],
        ['Snap', false, 'Snap is about speed. Mahjong is about building a hand, more like rummy.'],
        [
          'Solitaire',
          false,
          'Solitaire is for one player. Mahjong is for four and is more like rummy.',
        ],
      ),
    ],
  },
  introducesTerms: ['tile', 'hand'],
  ruleRefs: [RULE_IDS.TILES_SET],
  asides: [
    {
      tag: 'variant-aside',
      text: 'Other styles you may hear about include Hong Kong Mahjong (simpler scoring with a minimum to win), Japanese Riichi Mahjong (no Flowers or Seasons, and a special "riichi" call) and American Mahjong (Joker tiles and a yearly card of hands). This course teaches Chinese Classical first. Hong Kong Mahjong is offered as a separate module once you finish Modules 1–6, with its own Rules Reference. Riichi and American rules are not used in this course.',
      links: [
        { to: '/rules/hong-kong', label: 'Hong Kong Rules Reference' },
        { to: '/rules/compare', label: 'What differs from Chinese Classical' },
      ],
    },
    { tag: 'tip', text: 'Take your time. You can come back to any lesson whenever you like.' },
  ],
};
