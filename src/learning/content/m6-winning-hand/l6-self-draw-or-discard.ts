import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq, options } from '../helpers';
import type { Lesson } from '../types';

const ready = h('c1 c2 c3 b4 b5 b6 d7 d7 d7 d3 d4 E E');

export const lesson: Lesson = {
  id: 'm6-l6-self-draw-or-discard',
  moduleId: 'm6',
  order: 6,
  title: 'Winning by self-draw or by discard',
  objectives: [
    'Know the two ways to get your winning tile',
    'Know that any player may claim a discard to win',
  ],
  explanation: [
    {
      text: 'When your hand is ready, there are two ways the winning tile can arrive. You may {term:draw} it from the wall yourself. This is a win by {term:self-draw}.',
      visual: {
        kind: 'tray',
        groups: [
          {
            label: 'Ready hand',
            tiles: ready,
            claims: { waits: h('d2 d5'), waitType: 'multiple' },
          },
          { label: 'You draw', tiles: h('d5'), highlight: true },
        ],
      },
    },
    {
      text: 'Or another player may {term:discard} one of your waiting tiles. You may claim it straight away to win, whoever discarded it, even if it is not your turn.',
    },
    {
      text: 'Either way, you show your complete hand and call “Mahjong!”. Winning by self-draw is worth a little extra; Module 8 explains the scoring. If you claim a discard to win, the set it completes counts as exposed.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ label: 'Your ready hand', tiles: ready }] },
        caption: 'You are waiting for the 2 or 5 of Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Your ready hand', tiles: ready },
            { label: 'North discards', tiles: h('d2'), highlight: true },
          ],
        },
        caption: 'North discards a 2 of Dots. You may claim it and win.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 d2 d3 d4 E E'), claims: { complete: true } },
          ],
        },
        caption: '“Mahjong!” The hand is complete, won by a discard.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Your ready hand', tiles: ready },
            { label: 'You draw', tiles: h('d5'), highlight: true },
          ],
        },
        caption: 'If nobody had discarded it, you might have drawn the 5 of Dots yourself...',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 d3 d4 d5 E E'), claims: { complete: true } },
          ],
        },
        caption: '...and won by self-draw.',
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt:
      'You are waiting for the 5 of Dots. It is West’s turn, and West discards a 5 of Dots. What can you do?',
    hints: ['A winning tile can be claimed from any player.'],
    options: options(
      [
        'Claim it and win, even though it is not my turn',
        true,
        'Yes! Any player may claim a discard to win.',
      ],
      [
        'Wait until my turn and hope to draw one',
        false,
        'You could, but you don’t have to: you may claim the discard and win now.',
      ],
      [
        'Nothing: only the next player may take it',
        false,
        'For winning, any player may claim the discard.',
      ],
    ),
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm6-l6-q1',
        'What is a win by self-draw?',
        ['Where does the winning tile come from?'],
        ['You draw the winning tile from the wall yourself', true, 'Right.'],
        [
          'You win on your first turn',
          false,
          'Self-draw means you drew the winning tile yourself.',
        ],
      ),
      mcq(
        'm6-l6-q2',
        'Can you claim a discard to win if it is not your turn?',
        ['Winning is special.'],
        ['Yes', true, 'Right: any player may claim a discard to win.'],
        ['No', false, 'You can: a discard may be claimed to win whoever discarded it.'],
      ),
      mcq(
        'm6-l6-q3',
        'Which usually scores a little more?',
        ['Module 8 has the details.'],
        ['Winning by self-draw', true, 'Yes, a self-drawn win is worth a little extra.'],
        ['Winning by a discard', false, 'A self-drawn win scores a little extra.'],
      ),
      mcq(
        'm6-l6-q4',
        'You win by claiming a discard. What about the set it completes?',
        ['Claimed tiles are shown.'],
        ['It counts as exposed', true, 'Right.'],
        [
          'It counts as concealed',
          false,
          'A set completed with a claimed discard counts as exposed.',
        ],
      ),
      mcq(
        'm6-l6-q5',
        'What do you call out when you win?',
        ['The name of the game!'],
        ['“Mahjong!”', true, 'Yes.'],
        [
          '“Pung!”',
          false,
          'You call “Pung” when claiming a discard for a Pung. To win, call “Mahjong!”.',
        ],
      ),
    ],
  },
  introducesTerms: ['self-draw'],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR, RULE_IDS.HAND_WAITS],
};
