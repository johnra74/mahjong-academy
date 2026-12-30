import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { buildQ } from './shared';

export const lesson: Lesson = {
  id: 'm3-l2-pungs',
  moduleId: 'm3',
  order: 2,
  title: 'Pungs',
  objectives: ['Know what a Pung is', 'Build Pungs from suit and honor tiles'],
  explanation: [
    {
      text: 'A {term:pung} is three identical tiles. It is one of the two kinds of three-tile {term:set}.',
      visual: {
        kind: 'tray',
        groups: [{ label: 'Pung', tiles: h('b8 b8 b8'), claims: { meldType: 'pung' } }],
      },
    },
    {
      text: 'Pungs can be made from any suit tile and from any {term:honor-tile|honor tile}: three East Winds or three Green Dragons are Pungs too.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Pung', tiles: h('E E E'), claims: { meldType: 'pung' } },
          { label: 'Pung', tiles: h('Gd Gd Gd'), claims: { meldType: 'pung' } },
          { label: 'Pung', tiles: h('c1 c1 c1'), claims: { meldType: 'pung' } },
        ],
      },
    },
    {
      text: 'All three tiles must be identical. Three 2s from different suits are not a Pung, and nor are two 2s with a 3.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Not a set', tiles: h('c2 b2 d2'), claims: { meldType: 'invalid' } },
          { label: 'Not a set', tiles: h('d2 d2 d3'), claims: { meldType: 'invalid' } },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h('N d6 N c4 N d6') }] },
        caption: 'Look for three identical tiles.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Pung', tiles: h('N N N'), highlight: true, claims: { meldType: 'pung' } },
            { tiles: h('d6 c4 d6') },
          ],
        },
        caption: 'Three North Winds: a Pung.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Pung', tiles: h('N N N') },
            { label: 'Pair', tiles: h('d6 d6'), claims: { meldType: 'pair' } },
            { tiles: h('c4') },
          ],
        },
        caption: 'Two 6 of Dots are only a pair: a Pung needs a third.',
      },
    ],
  },
  exercise: {
    kind: 'buildMeld',
    prompt: 'Build two Pungs, one at a time.',
    hints: ['A Pung is three identical tiles.', 'Honor tiles can make Pungs too.'],
    tray: h('d3 d3 S d3 S b3 S d4'),
    target: 'pung',
    rounds: 2,
    successText: 'Two Pungs built.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-l2-q1', 'pung', 'c7 c7 c8 c7', ['Three identical tiles.']),
      buildQ('m3-l2-q2', 'pung', 'Wd Wd b1 Wd', ['The White Dragon looks like a frame.']),
      mcq(
        'm3-l2-q3',
        'Which of these is a Pung?',
        ['Count identical tiles.'],
        ['These', true, 'Yes: three identical 9 of Bamboo.', h('b9 b9 b9')],
        ['These', false, 'Same rank, different suits: not a Pung.', h('b9 c9 d9')],
        ['These', false, 'These are a run, not three identical tiles.', h('b7 b8 b9')],
      ),
      mcq(
        'm3-l2-q4',
        'Can honor tiles make a Pung?',
        ['A Pung only needs identical tiles.'],
        ['Yes', true, 'Right: three identical Winds or Dragons make a Pung.'],
        ['No', false, 'They can: three identical honor tiles are a Pung.'],
      ),
      mcq(
        'm3-l2-q5',
        'How many tiles are in a Pung?',
        ['It is one of the three-tile sets.'],
        ['Two', false, 'Two identical tiles are a pair.'],
        ['Three', true, 'Yes, three identical tiles.'],
        ['Four', false, 'Four identical tiles are a Kong, which you will meet soon.'],
      ),
    ],
  },
  introducesTerms: ['pung'],
  ruleRefs: [RULE_IDS.MELD_PUNG, RULE_IDS.MELD_SAME_KIND],
};
