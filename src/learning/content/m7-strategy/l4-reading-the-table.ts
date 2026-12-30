import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { discard, discardQ } from './shared';

const HAND = 'c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 b8 b8 E N';

export const lesson: Lesson = {
  id: 'm7-l4-reading-the-table',
  moduleId: 'm7',
  order: 4,
  title: 'Reading the table',
  objectives: [
    'Use the discards and exposed sets to count how many copies of a tile are left',
    'Spot dead tiles and let them go',
    'Notice what other players are collecting',
  ],
  explanation: [
    {
      text: 'There are four copies of every tile. Each copy you can see in a discard pile or in someone’s exposed set is one that can never come to you.',
    },
    {
      text: 'When every other copy of a tile you hold is visible, it is a {term:dead-tile}. A dead honor can never become a set at all. A dead number tile can never be part of a pair or a Pung, only a Chow. Either way it is a good tile to let go.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'In your hand', tiles: h('N') },
          { label: 'Already discarded', tiles: h('N N N') },
        ],
        caption: 'All three other North Winds are gone: your North Wind is dead.',
      },
    },
    {
      text: 'Counting helps with live tiles too. A lone East Wind with two East Winds already discarded has only one copy left to pair with, so it is weaker than a lone North Wind with all three still to come.',
    },
    {
      text: 'Exposed sets tell you what others are collecting. A player with two exposed Pungs of Bamboo may be building a hand of one suit, which scores well. Notice it, and think twice before you throw them the Bamboo they want.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'West has exposed', tiles: h('b2 b2 b2'), meld: 'exposed' },
          { label: '', tiles: h('b7 b7 b7'), meld: 'exposed' },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h(HAND) }] },
        caption: 'Two lone Winds: East and North. On their own they are equally weak.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Your hand', tiles: h(HAND) },
            { label: 'Discards on the table', tiles: h('N N N b2 c9 d4') },
          ],
        },
        caption: 'Now look at the discards: three North Winds are already gone.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Dead', tiles: h('N'), highlight: true },
            { label: 'Three copies still to come', tiles: h('E') },
          ],
        },
        caption: 'Your North Wind can never become a pair. Discard it and keep the East Wind.',
      },
    ],
  },
  exercise: {
    ...discard(
      'Look at the discards before you choose. Which tile would you discard?',
      HAND,
      'N',
      ['Two Winds are on their own.', 'Count the North Winds you can see.'],
      { discards: 'N N N b2 c9 d4' },
    ),
    successText: 'Right: the North Wind is dead, so it costs you nothing.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      discardQ('m7-l4-q1', HAND, 'E', ['Look at the other players’ exposed sets.'], {
        opponentSets: ['E E E', 'c7 c8 c9'],
      }),
      discardQ('m7-l4-q2', HAND, 'E', ['How many copies of each Wind are left?'], {
        discards: 'E E d9 b1',
      }),
      mcq(
        'm7-l4-q3',
        'What is a dead tile?',
        ['How many copies of each tile are there?'],
        ['One whose every other copy is visible', true, 'Right: no copy is left to match it.'],
        [
          'One of the loose tiles behind the break',
          false,
          'Loose tiles are replacements for Flowers, Seasons and Kongs. A dead tile is one you hold whose other copies are all visible.',
        ],
        [
          'Any discarded tile',
          false,
          'A discard is just a discard. A tile is dead when every other copy is visible.',
        ],
      ),
      mcq(
        'm7-l4-q4',
        'West has exposed a Pung of 3 Dots and a Pung of 6 Dots. What might West be collecting?',
        ['Look at the suit.'],
        [
          'Dots',
          true,
          'Right: West may be building a hand of one suit, so Dots you discard may help them.',
        ],
        ['Winds', false, 'Neither set is of Winds.'],
        ['Nothing in particular', false, 'Two sets of the same suit are a clue worth noticing.'],
      ),
      mcq(
        'm7-l4-q5',
        'You hold one Red Dragon. Two Red Dragons are in the discards. How many could still come to you?',
        ['There are four of each tile.'],
        ['One', true, 'Right: 4 − 1 in your hand − 2 discarded = 1.'],
        ['Two', false, 'Count your own: 4 − 1 − 2 = 1.'],
        ['Three', false, 'The two discarded ones can never come back to you.'],
      ),
    ],
  },
  introducesTerms: ['dead-tile'],
  ruleRefs: [RULE_IDS.TILES_SET],
};
