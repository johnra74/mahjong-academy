import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const OPTIONS = ['flower', 'season', 'wind', 'dragon'] as const;

const idq = (id: string, tile: string, hint: string): Question => ({
  id,
  kind: 'identifyCategory',
  prompt: 'What kind of tile is this?',
  hints: [hint],
  tiles: t(tile),
  options: [...OPTIONS],
});

export const lesson: Lesson = {
  id: 'm2-l6-bonus-tiles',
  moduleId: 'm2',
  order: 6,
  title: 'Flowers and Seasons',
  objectives: [
    'Recognise the four Flowers and four Seasons',
    'Know that each bonus tile has a number matching a seat',
    'Know what to do when you get a bonus tile',
  ],
  explanation: [
    {
      text: 'The eight {term:bonus-tile|bonus tiles} are the last family. Unlike every other tile, there is only one copy of each.',
    },
    {
      text: 'The four {term:flower|Flowers} show plants in red: 梅 plum, 蘭 orchid, 菊 chrysanthemum and 竹 bamboo. The four {term:season|Seasons} show 春 spring, 夏 summer, 秋 autumn and 冬 winter in blue.',
      visual: {
        kind: 'tray',
        groups: [
          {
            label: 'Flowers',
            tiles: t('flower-plum', 'flower-orchid', 'flower-chrysanthemum', 'flower-bamboo'),
          },
          {
            label: 'Seasons',
            tiles: t('season-spring', 'season-summer', 'season-autumn', 'season-winter'),
          },
        ],
      },
    },
    {
      text: 'Each bonus tile also has a number from 1 to 4. The numbers match the seats: 1 is East, 2 is South, 3 is West and 4 is North. A bonus tile that matches your own seat is worth extra: you will see how much in Module 8.',
      visual: {
        kind: 'tray',
        groups: [
          { label: '1: East', tiles: t('flower-plum', 'season-spring') },
          { label: '2: South', tiles: t('flower-orchid', 'season-summer') },
          { label: '3: West', tiles: t('flower-chrysanthemum', 'season-autumn') },
          { label: '4: North', tiles: t('flower-bamboo', 'season-winter') },
        ],
      },
    },
    {
      text: 'Bonus tiles are never kept in your {term:hand}. As soon as you get one, place it face up beside you and {term:draw} a replacement tile. They cannot be used in {term:set|sets}; they only add to your score.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 60 },
            highlight: ['hands'],
            seats: {
              east: {
                label: 'You',
                hand: t(
                  'char-2',
                  'char-3',
                  'char-4',
                  'bam-6',
                  'bam-6',
                  'dot-1',
                  'dot-2',
                  'dot-3',
                  'dot-9',
                  'wind-south',
                  'wind-south',
                  'dragon-red',
                  'season-winter',
                ),
              },
              south: { hand: 13 },
              west: { hand: 13 },
              north: { hand: 13 },
            },
          },
        },
        caption: 'You have just drawn a Season: Winter.',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 60 },
            highlight: ['east'],
            seats: {
              east: {
                label: 'You',
                hand: t(
                  'char-2',
                  'char-3',
                  'char-4',
                  'bam-6',
                  'bam-6',
                  'dot-1',
                  'dot-2',
                  'dot-3',
                  'dot-9',
                  'wind-south',
                  'wind-south',
                  'dragon-red',
                ),
                bonus: t('season-winter'),
              },
              south: { hand: 13 },
              west: { hand: 13 },
              north: { hand: 13 },
            },
          },
        },
        caption: 'Put it face up beside your hand...',
      },
      {
        state: {
          kind: 'table',
          table: {
            wall: { remaining: 59 },
            highlight: ['wall'],
            seats: {
              east: {
                label: 'You',
                hand: t(
                  'char-2',
                  'char-3',
                  'char-4',
                  'bam-6',
                  'bam-6',
                  'dot-1',
                  'dot-2',
                  'dot-3',
                  'dot-9',
                  'wind-south',
                  'wind-south',
                  'dragon-red',
                  'dot-4',
                ),
                bonus: t('season-winter'),
              },
              south: { hand: 13 },
              west: { hand: 13 },
              north: { hand: 13 },
            },
          },
        },
        caption: '...and draw a replacement tile from the wall. Then carry on with your turn.',
      },
    ],
  },
  exercise: {
    kind: 'identifyCategory',
    prompt: 'What kind of tile is this?',
    hints: [
      'Flowers are red plants; Seasons are blue.',
      'Winds show 東, 南, 西 or 北; Dragons show 中, 發 or a blue frame.',
    ],
    tiles: t(
      'flower-chrysanthemum',
      'season-spring',
      'wind-north',
      'season-autumn',
      'dragon-red',
      'flower-plum',
    ),
    options: [...OPTIONS],
    successText: 'You can spot every bonus tile.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      idq('m2-l6-q1', 'season-summer', 'Is the character red or blue?'),
      idq('m2-l6-q2', 'flower-bamboo', 'This is a plant, shown in red.'),
      mcq(
        'm2-l6-q3',
        'You draw a Flower. What do you do?',
        ['Bonus tiles never stay in your hand.'],
        ['Put it face up beside you and draw a replacement', true, 'Exactly right.'],
        [
          'Keep it hidden in your hand',
          false,
          'Bonus tiles are never kept in your hand. Show it and draw a replacement.',
        ],
        ['Discard it', false, 'You don’t discard it: set it aside face up and draw a replacement.'],
      ),
      mcq(
        'm2-l6-q4',
        'Which seat does the number 3 match?',
        ['1 is East, 2 is South...'],
        ['South', false, 'South is 2. Number 3 is West.'],
        ['West', true, 'Yes: 1 East, 2 South, 3 West, 4 North.'],
        ['North', false, 'North is 4. Number 3 is West.'],
      ),
      mcq(
        'm2-l6-q5',
        'How many copies of each bonus tile are in the set?',
        ['This is what makes bonus tiles different from all the others.'],
        ['One', true, 'Right: one of each, eight in all.'],
        ['Four', false, 'Other tiles have four copies, but each bonus tile has just one.'],
        ['Two', false, 'There is only one of each bonus tile.'],
      ),
    ],
  },
  introducesTerms: ['flower', 'season'],
  ruleRefs: [RULE_IDS.TILES_SET, RULE_IDS.MELD_NO_BONUS],
};
