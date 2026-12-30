import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const suitQ = (id: string, tile: string, hint: string): Question => ({
  id,
  kind: 'identifyCategory',
  prompt: 'Which suit is this tile?',
  hints: [hint],
  tiles: t(tile),
  options: ['characters', 'bamboo', 'dots'],
});

export const lesson: Lesson = {
  id: 'm2-l3-bamboo',
  moduleId: 'm2',
  order: 3,
  title: 'Bamboo 索子',
  objectives: [
    'Recognise the Bamboo suit, including the bird on the 1',
    'Read a Bamboo tile’s rank by counting its sticks',
    'Know which tiles are terminals and which are simples',
  ],
  explanation: [
    {
      text: 'Bamboo (索子, suǒzi) is the second {term:suit}. Its tiles show sticks of bamboo. To read the {term:rank}, just count the sticks: the 6 of Bamboo has six sticks.',
      visual: {
        kind: 'tray',
        groups: [{ tiles: t('bam-2', 'bam-3', 'bam-6') }],
        caption: 'Two, three and six sticks.',
      },
    },
    {
      text: 'There is one surprise: the 1 of Bamboo shows a bird instead of a single stick. Beginners often mistake it for a special tile, but it is an ordinary Bamboo tile with rank 1.',
      visual: { kind: 'tray', groups: [{ label: '1 of Bamboo', tiles: t('bam-1') }] },
    },
    {
      text: 'In every suit, the 1 and the 9 are called {term:terminal|terminals}, because they sit at the ends of the suit. The ranks 2 to 8 are called {term:simple|simples}. Some scores later on depend on this difference.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Terminals', tiles: t('bam-1', 'bam-9'), highlight: true },
          {
            label: 'Simples',
            tiles: t('bam-2', 'bam-3', 'bam-4', 'bam-5', 'bam-6', 'bam-7', 'bam-8'),
          },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: t('bam-1') }] },
        caption: 'The 1 of Bamboo: a bird.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: t('bam-1', 'bam-2', 'bam-3', 'bam-4', 'bam-5') }],
        },
        caption: 'From 2 onwards, count the sticks.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              tiles: t(
                'bam-1',
                'bam-2',
                'bam-3',
                'bam-4',
                'bam-5',
                'bam-6',
                'bam-7',
                'bam-8',
                'bam-9',
              ),
            },
          ],
        },
        caption: 'The whole Bamboo suit, 1 to 9.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Bamboo', tiles: t('bam-5') },
            { label: 'Dots', tiles: t('dot-5') },
            { label: 'Characters', tiles: t('char-5') },
          ],
        },
        caption: 'Same rank, three suits: sticks, circles and Chinese numbers.',
      },
    ],
  },
  exercise: {
    kind: 'identifyCategory',
    prompt: 'Which suit is this tile?',
    hints: [
      'Sticks mean Bamboo, circles mean Dots, and a red 萬 means Characters.',
      'Remember the bird on the 1 of Bamboo.',
    ],
    tiles: t('bam-7', 'dot-4', 'bam-1', 'char-6', 'bam-9', 'dot-8'),
    options: ['characters', 'bamboo', 'dots'],
    successText: 'Great: even the bird didn’t fool you.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      suitQ('m2-l3-q1', 'bam-1', 'Which suit has a bird on its 1?'),
      suitQ('m2-l3-q2', 'bam-8', 'Sticks or circles?'),
      mcq(
        'm2-l3-q3',
        'What rank is this tile? {tile:bam-5}',
        ['Count the sticks.'],
        ['4', false, 'Count again: it has five sticks.'],
        ['5', true, 'Yes: five sticks, the 5 of Bamboo.'],
        ['6', false, 'It has five sticks, so it is the 5 of Bamboo.'],
      ),
      mcq(
        'm2-l3-q4',
        'Which of these is a terminal?',
        ['Terminals are at the ends of a suit.'],
        ['The 9 of Bamboo', true, 'Yes. The 1s and 9s are terminals.', t('bam-9')],
        ['The 5 of Bamboo', false, 'The 5 is in the middle: it is a simple.', t('bam-5')],
        ['The 2 of Bamboo', false, 'The 2 is a simple. Terminals are the 1s and 9s.', t('bam-2')],
      ),
      mcq(
        'm2-l3-q5',
        'What does the 1 of Bamboo show?',
        ['It is the one Bamboo tile without counted sticks.'],
        ['A bird', true, 'Right. It is still an ordinary Bamboo tile, rank 1.'],
        ['One circle', false, 'One circle is the 1 of Dots.'],
        ['A red character', false, 'That describes Characters or the Red Dragon.'],
      ),
    ],
  },
  introducesTerms: ['terminal', 'simple'],
  ruleRefs: [RULE_IDS.TILES_SET],
};
