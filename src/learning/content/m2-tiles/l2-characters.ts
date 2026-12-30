import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const numerals = {
  kind: 'tray' as const,
  groups: ['1 一', '2 二', '3 三', '4 四', '5 五', '6 六', '7 七', '8 八', '9 九'].map(
    (label, i) => ({
      label,
      tiles: t(`char-${i + 1}`),
    }),
  ),
};

const rankQ = (id: string, rank: number, wrong: [number, number], hint: string): Question =>
  mcq(
    id,
    `What number is this Characters tile? {tile:char-${rank}}`,
    [
      hint,
      'Look at the top character only; the red one at the bottom is the same on every Characters tile.',
    ],
    ...([rank, ...wrong] as const)
      .map(
        (n) =>
          [
            String(n),
            n === rank,
            n === rank
              ? `Yes, that is the ${rank} of Characters.`
              : `Not quite: this tile is the ${rank} of Characters.`,
          ] as [string, boolean, string],
      )
      .sort((a, b) => Number(a[0]) - Number(b[0])),
  );

export const lesson: Lesson = {
  id: 'm2-l2-characters',
  moduleId: 'm2',
  order: 2,
  title: 'Characters 萬子',
  objectives: [
    'Recognise the Characters suit',
    'Read the Chinese numbers from 一 (1) to 九 (9)',
    'Know that every tile has four identical copies',
  ],
  explanation: [
    {
      text: 'Characters (萬子, wànzi) is the first {term:suit}. Every Characters tile shows the red character 萬 at the bottom. On top is a Chinese number: the tile’s {term:rank}, from 1 to 9.',
      visual: {
        kind: 'tray',
        groups: [{ tiles: t('char-1', 'char-5', 'char-9') }],
        caption: 'The 1, 5 and 9 of Characters.',
      },
    },
    {
      text: 'The numbers are easier to read than they look. 一, 二 and 三 are just one, two and three lines. 四 is a box, 五 has a zig-zag, 六 has a roof and two legs, 七 is a cross, 八 is two strokes like an upside-down V and 九 has a hook.',
      visual: {
        ...numerals,
        caption:
          'From 一 (1) to 九 (9). The small number in the corner of our tiles helps while you learn.',
      },
    },
    {
      text: 'There are four copies of every tile in the set: four 1 of Characters, four 2 of Characters, and so on. Identical tiles always look exactly the same.',
      visual: {
        kind: 'tray',
        groups: [{ label: 'All four copies', tiles: t('char-7', 'char-7', 'char-7', 'char-7') }],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: t('char-1', 'char-2', 'char-3') }] },
        caption: '一, 二, 三: one, two and three lines.',
      },
      {
        state: { kind: 'tray', groups: [{ tiles: t('char-4', 'char-5', 'char-6') }] },
        caption: '四, 五, 六: four, five and six.',
      },
      {
        state: { kind: 'tray', groups: [{ tiles: t('char-7', 'char-8', 'char-9') }] },
        caption: '七, 八, 九: seven, eight and nine.',
      },
      { state: numerals, caption: 'The whole suit, in order from 1 to 9.' },
    ],
  },
  exercise: {
    kind: 'matchIdentical',
    prompt: 'Find the pairs of identical tiles. Select one tile, then its twin.',
    hints: [
      'Compare the top character of each tile.',
      'The small number in the corner can help you check.',
    ],
    tiles: t(
      'char-3',
      'char-7',
      'char-1',
      'char-9',
      'char-5',
      'char-3',
      'char-2',
      'char-9',
      'char-7',
      'char-2',
      'char-1',
      'char-5',
    ),
    successText: 'Every pair found. You can read Characters!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      rankQ('m2-l2-q1', 4, [3, 6], '四 looks like a box.'),
      rankQ('m2-l2-q2', 8, [2, 7], '八 is two strokes, like an upside-down V.'),
      rankQ('m2-l2-q3', 3, [1, 2], 'Count the lines.'),
      {
        id: 'm2-l2-q4',
        kind: 'matchIdentical',
        prompt: 'Select the two identical tiles.',
        hints: ['Look at the top character.'],
        tiles: t('char-6', 'char-9', 'char-6', 'char-9'),
      },
      mcq(
        'm2-l2-q5',
        'How many copies of the 5 of Characters are in a set?',
        ['Every suit tile has the same number of copies.'],
        ['One', false, 'Only bonus tiles have one copy. Suit tiles have four.'],
        ['Four', true, 'Yes, four copies of every suit tile.'],
        ['Nine', false, 'Nine is the highest rank. Each tile has four copies.'],
      ),
    ],
  },
  introducesTerms: ['rank'],
  ruleRefs: [RULE_IDS.TILES_SET],
};
