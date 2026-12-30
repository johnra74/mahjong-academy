import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const nhQ = (id: string, tiles: string[], hint: string): Question => ({
  id,
  kind: 'sortIntoGroups',
  prompt: 'Put each tile in the right group.',
  hints: [hint],
  tiles: t(...tiles),
  groups: ['numbered', 'honor'],
});

const windQ = (
  id: string,
  tile: string,
  name: string,
  hint: string,
  others: [string, string],
): Question =>
  mcq(
    id,
    `Which tile is this? {tile:${tile}}`,
    [hint],
    [name, true, `Yes, that is the ${name}.`],
    [others[0], false, `Not quite: this tile is the ${name}.`],
    [others[1], false, `Not quite: this tile is the ${name}.`],
  );

export const lesson: Lesson = {
  id: 'm2-l5-honors',
  moduleId: 'm2',
  order: 5,
  title: 'Winds and Dragons',
  objectives: [
    'Recognise the four Winds and three Dragons',
    'Tell numbered tiles from honor tiles',
  ],
  explanation: [
    {
      text: 'The {term:honor-tile|honor tiles} have no {term:rank}. There are two kinds: Winds and Dragons, with four copies of each tile.',
    },
    {
      text: 'The four {term:wind|Winds} show one black character each: 東 East, 南 South, 西 West and 北 North. They match the {term:seat-wind|seat winds} you met in Module 1.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'East 東', tiles: t('wind-east') },
          { label: 'South 南', tiles: t('wind-south') },
          { label: 'West 西', tiles: t('wind-west') },
          { label: 'North 北', tiles: t('wind-north') },
        ],
      },
    },
    {
      text: 'The three {term:dragon|Dragons} are Red (a red 中, meaning centre), Green (a green 發, meaning fortune) and White (a blank tile, drawn here as a blue frame).',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Red 中', tiles: t('dragon-red') },
          { label: 'Green 發', tiles: t('dragon-green') },
          { label: 'White 白', tiles: t('dragon-white') },
        ],
      },
    },
    {
      text: 'Because honor tiles have no numbers, they can never make a run like 3, 4, 5. They can only be grouped as identical tiles. You will see why that matters in Module 3.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Numbered: a run is possible', tiles: t('dot-3', 'dot-4', 'dot-5') },
          {
            label: 'Honor: identical tiles only',
            tiles: t('dragon-green', 'dragon-green', 'dragon-green'),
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
          groups: [{ tiles: t('wind-east', 'wind-south', 'wind-west', 'wind-north') }],
        },
        caption: 'The Winds in playing order: East, South, West, North.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: t('dragon-red', 'dragon-green', 'dragon-white') }],
        },
        caption: 'The Dragons: Red, Green and White.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Numbered tiles', tiles: t('char-2', 'bam-7', 'dot-9') },
            { label: 'Honor tiles', tiles: t('wind-west', 'dragon-red') },
          ],
        },
        caption: 'Numbered tiles have a rank; honor tiles do not.',
      },
    ],
  },
  exercise: {
    kind: 'sortIntoGroups',
    prompt: 'Sort the tiles into numbered tiles and honor tiles.',
    hints: ['Numbered tiles are the suit tiles, 1 to 9.', 'Winds and Dragons are honor tiles.'],
    tiles: t(
      'wind-east',
      'dot-4',
      'dragon-white',
      'char-9',
      'wind-north',
      'bam-1',
      'dragon-green',
      'dot-2',
    ),
    groups: ['numbered', 'honor'],
    successText: 'Well sorted!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      windQ('m2-l5-q1', 'wind-south', 'South Wind', '南 is South.', ['North Wind', 'East Wind']),
      windQ('m2-l5-q2', 'dragon-green', 'Green Dragon', 'It is a green character.', [
        'Red Dragon',
        'White Dragon',
      ]),
      nhQ(
        'm2-l5-q3',
        ['dragon-white', 'dot-1'],
        'The White Dragon is blank, drawn as a frame; it has no number.',
      ),
      mcq(
        'm2-l5-q4',
        'Can honor tiles form a run like 3, 4, 5?',
        ['A run needs numbers in order.'],
        ['Yes', false, 'Honor tiles have no numbers, so they cannot form runs.'],
        ['No', true, 'Right. Honors can only be grouped as identical tiles.'],
      ),
      nhQ('m2-l5-q5', ['wind-west', 'char-5', 'dragon-red'], 'Winds and Dragons are honors.'),
    ],
  },
  introducesTerms: ['wind', 'dragon'],
  ruleRefs: [RULE_IDS.TILES_SET, RULE_IDS.MELD_CHOW_SUITS_ONLY],
};
