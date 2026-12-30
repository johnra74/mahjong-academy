import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const families = {
  kind: 'tray' as const,
  groups: [
    { label: 'Suit tiles (108)', tiles: t('char-1', 'char-5', 'bam-3', 'bam-9', 'dot-2', 'dot-7') },
    {
      label: 'Honor tiles (28)',
      tiles: t('wind-east', 'wind-north', 'dragon-red', 'dragon-white'),
    },
    { label: 'Bonus tiles (8)', tiles: t('flower-plum', 'season-summer') },
  ],
};

const idq = (id: string, tile: string, hint: string): Question => ({
  id,
  kind: 'identifyCategory',
  prompt: 'Which family does this tile belong to?',
  hints: [hint],
  tiles: t(tile),
  options: ['suit', 'honor', 'bonus'],
});

export const lesson: Lesson = {
  id: 'm2-l1-tile-families',
  moduleId: 'm2',
  order: 1,
  title: 'The three families of tiles',
  objectives: [
    'Know that the 144 tiles come in three families',
    'Tell suit tiles, honor tiles and bonus tiles apart',
    'Know how many tiles are in each family',
  ],
  explanation: [
    {
      text: 'All 144 {term:tile|tiles} belong to one of three families. Once you can tell the families apart, every tile becomes much easier to read.',
      visual: { ...families, caption: 'Examples from each family.' },
    },
    {
      text: '{term:suit|Suit tiles} have a number from 1 to 9. There are three suits: Characters, Bamboo and Dots. With four copies of each tile, that makes 108 suit tiles, most of the set.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Characters', tiles: t('char-3') },
          { label: 'Bamboo', tiles: t('bam-3') },
          { label: 'Dots', tiles: t('dot-3') },
        ],
        caption: 'The Three of each suit.',
      },
    },
    {
      text: '{term:honor-tile|Honor tiles} have no number. There are four Winds and three Dragons, with four copies of each: 28 honor tiles.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Winds', tiles: t('wind-east', 'wind-south', 'wind-west', 'wind-north') },
          { label: 'Dragons', tiles: t('dragon-red', 'dragon-green', 'dragon-white') },
        ],
      },
    },
    {
      text: '{term:bonus-tile|Bonus tiles} are the four Flowers and four Seasons, just one of each. They are never part of your {term:set|sets}; they simply add to your score.',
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
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [
            {
              tiles: t(
                'dot-7',
                'wind-east',
                'bam-3',
                'flower-plum',
                'char-5',
                'dragon-red',
                'season-summer',
                'dot-2',
                'wind-north',
                'char-1',
                'bam-9',
                'dragon-white',
              ),
            },
          ],
        },
        caption: 'Here is a mixed handful of tiles.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Suit tiles',
              tiles: t('dot-7', 'bam-3', 'char-5', 'dot-2', 'char-1', 'bam-9'),
              highlight: true,
            },
            {
              tiles: t(
                'wind-east',
                'flower-plum',
                'dragon-red',
                'season-summer',
                'wind-north',
                'dragon-white',
              ),
            },
          ],
        },
        caption: 'First, the tiles with numbers: the suit tiles.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Suit tiles',
              tiles: t('dot-7', 'bam-3', 'char-5', 'dot-2', 'char-1', 'bam-9'),
            },
            {
              label: 'Honor tiles',
              tiles: t('wind-east', 'dragon-red', 'wind-north', 'dragon-white'),
              highlight: true,
            },
            { tiles: t('flower-plum', 'season-summer') },
          ],
        },
        caption: 'Next, the Winds and Dragons: the honor tiles.',
      },
      {
        state: { ...families },
        caption: 'What is left are the Flowers and Seasons: the bonus tiles. Three families!',
      },
    ],
  },
  exercise: {
    kind: 'identifyCategory',
    prompt: 'Which family does this tile belong to?',
    hints: [
      'Does the tile show a number from 1 to 9? Then it is a suit tile.',
      'Winds and Dragons are honor tiles; Flowers and Seasons are bonus tiles.',
    ],
    tiles: t('dot-6', 'dragon-green', 'season-autumn', 'char-2', 'wind-south', 'bam-1'),
    options: ['suit', 'honor', 'bonus'],
    successText: 'You sorted every tile into its family.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      idq('m2-l1-q1', 'wind-west', 'Does it have a number from 1 to 9?'),
      idq('m2-l1-q2', 'bam-4', 'Count the sticks: does it show a number?'),
      idq('m2-l1-q3', 'flower-orchid', 'There is only one tile like this in the whole set.'),
      mcq(
        'm2-l1-q4',
        'How many suit tiles are there?',
        ['Three suits × nine ranks × four copies.'],
        ['36', false, 'That is one suit. Three suits make 108.'],
        ['108', true, 'Yes: 3 suits × 9 ranks × 4 copies = 108.'],
        ['144', false, '144 is the whole set, including honors and bonus tiles.'],
      ),
      mcq(
        'm2-l1-q5',
        'Which family has no numbers on its tiles?',
        ['Think of the Winds and Dragons.'],
        ['Suit tiles', false, 'Suit tiles are numbered 1 to 9.'],
        ['Honor tiles', true, 'Right. Winds and Dragons have no numbers.'],
        ['All of them have numbers', false, 'Honor tiles (Winds and Dragons) have no numbers.'],
      ),
    ],
  },
  introducesTerms: ['suit', 'honor-tile', 'bonus-tile'],
  ruleRefs: [RULE_IDS.TILES_SET],
};
