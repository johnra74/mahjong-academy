import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq, options } from '../helpers';
import type { Lesson } from '../types';

export const lesson: Lesson = {
  id: 'm6-l5-concealed-and-exposed',
  moduleId: 'm6',
  order: 5,
  title: 'Concealed and exposed sets',
  objectives: ['Tell concealed sets from exposed sets', 'Know why keeping sets concealed matters'],
  explanation: [
    {
      text: 'A set you build only from tiles you drew yourself stays hidden in your hand. It is {term:concealed}. Nobody else knows it is there.',
      visual: {
        kind: 'tray',
        groups: [
          {
            label: 'Concealed Pung',
            tiles: h('b6 b6 b6'),
            meld: 'concealed',
            claims: { meldType: 'pung' },
          },
        ],
      },
    },
    {
      text: 'When you complete a set with another player’s {term:discard}, you must show that set face up on the table. It becomes {term:exposed}. The claimed tile is often laid sideways, to show it came from someone else.',
      visual: {
        kind: 'tray',
        groups: [
          {
            label: 'Exposed Pung',
            tiles: h('b6 b6 b6'),
            meld: 'exposed',
            claims: { meldType: 'pung' },
          },
        ],
      },
    },
    {
      text: 'Both kinds count towards your four sets. But there are two good reasons to keep sets concealed when you can: concealed sets score more than exposed ones, and exposed sets tell the other players what you are collecting.',
    },
    {
      text: 'You learned when you may claim a discard in Module 5. Module 8 shows how much each kind of set scores.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ label: 'In your hand', tiles: h('d4 d5 c9 c9') }] },
        caption: 'You hold 4-5 of Dots and two 9 of Characters.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Drawn from the wall', tiles: h('d6'), highlight: true },
            { label: 'In your hand', tiles: h('d4 d5 c9 c9') },
          ],
        },
        caption: 'You draw the 6 of Dots from the wall yourself...',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Concealed Chow',
              tiles: h('d4 d5 d6'),
              meld: 'concealed',
              claims: { meldType: 'chow' },
            },
            { tiles: h('c9 c9') },
          ],
        },
        caption: '...so 4-5-6 of Dots stays concealed in your hand.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Discarded by South', tiles: h('c9'), highlight: true },
            { tiles: h('c9 c9') },
          ],
        },
        caption: 'Later, South discards a 9 of Characters, and you claim it.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Exposed Pung',
              tiles: h('c9 c9 c9'),
              meld: 'exposed',
              claims: { meldType: 'pung' },
            },
          ],
        },
        caption: 'Your Pung of 9s must now be shown face up: it is exposed.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'Which of these sets is exposed?',
    hints: ['Exposed sets are shown face up on the table.', 'Look for the sideways tile.'],
    visual: {
      kind: 'tray',
      groups: [
        { label: 'Set A', tiles: h('Rd Rd Rd'), meld: 'concealed' },
        { label: 'Set B', tiles: h('b2 b3 b4'), meld: 'exposed' },
      ],
    },
    options: options(
      ['Set A', false, 'Set A is concealed: it is kept in the hand.'],
      ['Set B', true, 'Yes. Set B is face up on the table, with the claimed tile turned sideways.'],
    ),
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm6-l5-q1',
        'You complete a Pung with a tile you drew from the wall. Is the Pung concealed or exposed?',
        ['Did anyone else’s tile go into it?'],
        ['Concealed', true, 'Right: you made it from your own draws.'],
        ['Exposed', false, 'It stays concealed: only claimed discards force a set to be shown.'],
      ),
      mcq(
        'm6-l5-q2',
        'You claim West’s discard to finish a Chow. What happens to the Chow?',
        ['Claiming has a price.'],
        ['It is shown face up: exposed', true, 'Yes.'],
        ['It stays hidden', false, 'A set made with a claimed discard must be shown face up.'],
      ),
      mcq(
        'm6-l5-q3',
        'Do exposed sets count towards your four sets?',
        ['A set is a set.'],
        ['Yes', true, 'Right: concealed and exposed sets both count.'],
        ['No', false, 'They do count; they just score less.'],
      ),
      mcq(
        'm6-l5-q4',
        'Which is a reason to keep sets concealed?',
        ['Think about scoring and about what others can see.'],
        ['Concealed sets score more and keep your plans secret', true, 'Exactly.'],
        [
          'Concealed sets let you skip turns',
          false,
          'They don’t change turns. They score more and hide your plans.',
        ],
        ['You must keep all sets concealed to win', false, 'You can win with exposed sets too.'],
      ),
      mcq(
        'm6-l5-q5',
        'Why is the claimed tile in an exposed set often turned sideways?',
        ['It records something.'],
        ['To show it came from another player', true, 'Right.'],
        ['Because it is worth double', false, 'It is just a reminder that the tile was claimed.'],
      ),
    ],
  },
  introducesTerms: ['concealed', 'exposed'],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR],
};
