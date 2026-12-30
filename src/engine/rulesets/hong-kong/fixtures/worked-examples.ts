/**
 * The worked examples of the Hong Kong Rules Reference (docs/rules/hong-kong.md, "Worked
 * examples"), as data (tasks T025). Each `id` is the example's anchor. The scoring and settlement
 * tests run every one (HR-2, HR-5), and docExamples.test.ts checks each against the document:
 * its pattern lines, faan, payments and net. Examples 35 to 37 are about rotation only and have no
 * hand; rotation.test.ts covers them.
 */
import type { Seat, TileKindId } from '@/domain/tiles';
import type { WinMethod } from '@/engine/rules/types';
import type { FixtureSet } from '@/engine/rulesets/chinese-classical/fixtures/scoring-examples';

export interface HkExample {
  id: string;
  title: string;
  seatWind: Seat;
  roundWind: Seat;
  winBy: WinMethod;
  /** Who discarded the winning tile, or whose Kong was robbed. */
  from?: Seat;
  winningTile: TileKindId;
  sets: FixtureSet[];
  bonus: TileKindId[];
  flags: Record<string, boolean>;
  expected: {
    lines: { ruleId: string; faan: number }[];
    totalFaan: number;
    faan: number;
    limitApplied: boolean;
    meetsMinimum: boolean;
    /** The base payment for `faan` (HK-FAAN-TABLE). */
    base: number;
    /** Absent when the hand is below the minimum and cannot be won. */
    settlement?: {
      payments: { from: Seat; to: Seat; amount: number }[];
      deltas: Record<Seat, number>;
    };
  };
}

export const HK_EXAMPLES = [
  {
    id: 'HK-EX-01',
    title: 'The plainest valid win',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-6', 'dot-7', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-2', 'dot-3', 'dot-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-5', 'bam-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-CHOWS',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-CONCEALED',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'south',
            amount: 16,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'north',
            to: 'south',
            amount: 8,
          },
        ],
        deltas: {
          east: -8,
          south: 32,
          west: -16,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-02',
    title: 'Complete, but not a win',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-6', 'dot-7', 'dot-8'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['dot-2', 'dot-3', 'dot-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-5', 'bam-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-CHOWS',
          faan: 1,
        },
      ],
      totalFaan: 1,
      faan: 1,
      limitApplied: false,
      meetsMinimum: false,
      base: 2,
    },
  },
  {
    id: 'HK-EX-03',
    title: 'Self-drawn with your own Flower',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-9',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-3', 'bam-4', 'bam-5'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-7', 'dot-8', 'dot-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-2', 'dot-3', 'dot-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['char-9', 'char-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-ALL-CHOWS',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 16,
          },
          {
            from: 'south',
            to: 'west',
            amount: 16,
          },
          {
            from: 'north',
            to: 'west',
            amount: 16,
          },
        ],
        deltas: {
          east: -16,
          south: -16,
          west: 48,
          north: -16,
        },
      },
    },
  },
  {
    id: 'HK-EX-04',
    title: 'A Dragon Pung, concealed and self-drawn',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-2', 'bam-3', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-5', 'bam-6', 'bam-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-8', 'dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['char-1', 'char-1'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-spring'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-CONCEALED',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 16,
          },
          {
            from: 'south',
            to: 'north',
            amount: 16,
          },
          {
            from: 'west',
            to: 'north',
            amount: 16,
          },
        ],
        deltas: {
          east: -16,
          south: -16,
          west: -16,
          north: 48,
        },
      },
    },
  },
  {
    id: 'HK-EX-05',
    title: "The dealer's double wind",
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'discard',
    from: 'south',
    winningTile: 'bam-2',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-east', 'wind-east', 'wind-east'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-4', 'dot-5', 'dot-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-7', 'char-8', 'char-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-2', 'bam-2'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SEAT-WIND',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-PREVAILING-WIND',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 16,
          },
          {
            from: 'west',
            to: 'east',
            amount: 8,
          },
          {
            from: 'north',
            to: 'east',
            amount: 8,
          },
        ],
        deltas: {
          east: 32,
          south: -16,
          west: -8,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-06',
    title: 'All Pungs',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'north',
    winningTile: 'dot-3',
    sets: [
      {
        type: 'pung',
        kinds: ['char-2', 'char-2', 'char-2'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['bam-5', 'bam-5', 'bam-5'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dot-7', 'dot-7', 'dot-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-9', 'bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-3', 'dot-3'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum', 'season-winter'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'north',
            to: 'south',
            amount: 16,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'west',
            to: 'south',
            amount: 8,
          },
        ],
        deltas: {
          east: -8,
          south: 32,
          west: -8,
          north: -16,
        },
      },
    },
  },
  {
    id: 'HK-EX-07',
    title: 'Mixed one suit',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    from: 'east',
    winningTile: 'dragon-green',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-6', 'bam-7', 'bam-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['bam-9', 'bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dragon-green', 'dragon-green'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-orchid'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-MIXED-ONE-SUIT',
          faan: 3,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 16,
          },
          {
            from: 'south',
            to: 'west',
            amount: 8,
          },
          {
            from: 'north',
            to: 'west',
            amount: 8,
          },
        ],
        deltas: {
          east: -16,
          south: -8,
          west: 32,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-08',
    title: 'Patterns stack',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    from: 'south',
    winningTile: 'wind-south',
    sets: [
      {
        type: 'pung',
        kinds: ['dot-3', 'dot-3', 'dot-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dot-6', 'dot-6', 'dot-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-white', 'dragon-white', 'dragon-white'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dot-8', 'dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-winter'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-MIXED-ONE-SUIT',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-SEASON',
          faan: 1,
        },
      ],
      totalFaan: 8,
      faan: 8,
      limitApplied: false,
      meetsMinimum: true,
      base: 64,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'north',
            amount: 128,
          },
          {
            from: 'east',
            to: 'north',
            amount: 64,
          },
          {
            from: 'west',
            to: 'north',
            amount: 64,
          },
        ],
        deltas: {
          east: -64,
          south: -128,
          west: -64,
          north: 256,
        },
      },
    },
  },
  {
    id: 'HK-EX-09',
    title: 'Pure one suit',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-5',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-7', 'char-8', 'char-9'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['char-2', 'char-2', 'char-2'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['char-5', 'char-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-PURE-ONE-SUIT',
          faan: 7,
        },
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 9,
      faan: 9,
      limitApplied: false,
      meetsMinimum: true,
      base: 96,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 192,
          },
          {
            from: 'west',
            to: 'east',
            amount: 192,
          },
          {
            from: 'north',
            to: 'east',
            amount: 192,
          },
        ],
        deltas: {
          east: 576,
          south: -192,
          west: -192,
          north: -192,
        },
      },
    },
  },
  {
    id: 'HK-EX-10',
    title: 'Exactly the limit',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'dot-9',
    sets: [
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-3', 'dot-4', 'dot-5'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-5', 'dot-6', 'dot-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-7', 'dot-8', 'dot-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-9', 'dot-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-PURE-ONE-SUIT',
          faan: 7,
        },
        {
          ruleId: 'HK-FAAN-ALL-CHOWS',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-CONCEALED',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'south',
            amount: 256,
          },
          {
            from: 'east',
            to: 'south',
            amount: 128,
          },
          {
            from: 'north',
            to: 'south',
            amount: 128,
          },
        ],
        deltas: {
          east: -128,
          south: 512,
          west: -256,
          north: -128,
        },
      },
    },
  },
  {
    id: 'HK-EX-11',
    title: 'Capped at the limit',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-2',
    sets: [
      {
        type: 'pung',
        kinds: ['bam-1', 'bam-1', 'bam-1'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['bam-4', 'bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-6', 'bam-6', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-8', 'bam-8', 'bam-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-2', 'bam-2'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-PURE-ONE-SUIT',
          faan: 7,
        },
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 12,
      faan: 10,
      limitApplied: true,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 256,
          },
          {
            from: 'south',
            to: 'west',
            amount: 256,
          },
          {
            from: 'north',
            to: 'west',
            amount: 256,
          },
        ],
        deltas: {
          east: -256,
          south: -256,
          west: 768,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-12',
    title: 'Small three Dragons',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'east',
    winningTile: 'char-2',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dragon-white', 'dragon-white'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-6', 'char-7', 'char-8'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-summer'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SMALL-DRAGONS',
          faan: 5,
        },
        {
          ruleId: 'HK-FAAN-MIXED-ONE-SUIT',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-OWN-SEASON',
          faan: 1,
        },
      ],
      totalFaan: 9,
      faan: 9,
      limitApplied: false,
      meetsMinimum: true,
      base: 96,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 192,
          },
          {
            from: 'west',
            to: 'south',
            amount: 96,
          },
          {
            from: 'north',
            to: 'south',
            amount: 96,
          },
        ],
        deltas: {
          east: -192,
          south: 384,
          west: -96,
          north: -96,
        },
      },
    },
  },
  {
    id: 'HK-EX-13',
    title: 'Great three Dragons',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-7',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-white', 'dragon-white', 'dragon-white'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-3', 'dot-4', 'dot-5'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-7', 'bam-7'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-GREAT-DRAGONS',
          faan: 8,
        },
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
      ],
      totalFaan: 9,
      faan: 9,
      limitApplied: false,
      meetsMinimum: true,
      base: 96,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 192,
          },
          {
            from: 'south',
            to: 'north',
            amount: 192,
          },
          {
            from: 'west',
            to: 'north',
            amount: 192,
          },
        ],
        deltas: {
          east: -192,
          south: -192,
          west: -192,
          north: 576,
        },
      },
    },
  },
  {
    id: 'HK-EX-14',
    title: 'Small four Winds',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'bam-4',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-east', 'wind-east', 'wind-east'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-south', 'wind-south', 'wind-south'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['wind-west', 'wind-west'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SMALL-WINDS',
          faan: 6,
        },
        {
          ruleId: 'HK-FAAN-SEAT-WIND',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-PREVAILING-WIND',
          faan: 1,
        },
      ],
      totalFaan: 8,
      faan: 8,
      limitApplied: false,
      meetsMinimum: true,
      base: 64,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'east',
            amount: 128,
          },
          {
            from: 'south',
            to: 'east',
            amount: 64,
          },
          {
            from: 'north',
            to: 'east',
            amount: 64,
          },
        ],
        deltas: {
          east: 256,
          south: -64,
          west: -128,
          north: -64,
        },
      },
    },
  },
  {
    id: 'HK-EX-15',
    title: 'Mixed terminals and honors',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    from: 'north',
    winningTile: 'wind-south',
    sets: [
      {
        type: 'pung',
        kinds: ['char-1', 'char-1', 'char-1'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dot-9', 'dot-9', 'dot-9'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-9', 'bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-orchid'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-MIXED-ORPHANS',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
      ],
      totalFaan: 5,
      faan: 5,
      limitApplied: false,
      meetsMinimum: true,
      base: 24,
      settlement: {
        payments: [
          {
            from: 'north',
            to: 'west',
            amount: 48,
          },
          {
            from: 'east',
            to: 'west',
            amount: 24,
          },
          {
            from: 'south',
            to: 'west',
            amount: 24,
          },
        ],
        deltas: {
          east: -24,
          south: -24,
          west: 96,
          north: -48,
        },
      },
    },
  },
  {
    id: 'HK-EX-16',
    title: 'The last tile of the wall',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-4',
    sets: [
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-5', 'bam-6', 'bam-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-8', 'dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-orchid'],
    flags: {
      lastTile: true,
    },
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-LAST-TILE',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 16,
          },
          {
            from: 'west',
            to: 'south',
            amount: 16,
          },
          {
            from: 'north',
            to: 'south',
            amount: 16,
          },
        ],
        deltas: {
          east: -16,
          south: 48,
          west: -16,
          north: -16,
        },
      },
    },
  },
  {
    id: 'HK-EX-17',
    title: 'The last discard',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'dot-9',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-3', 'char-4', 'char-5'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-6', 'char-7', 'char-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-9', 'dot-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-bamboo'],
    flags: {
      lastTile: true,
    },
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-LAST-TILE',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'north',
            amount: 16,
          },
          {
            from: 'east',
            to: 'north',
            amount: 8,
          },
          {
            from: 'south',
            to: 'north',
            amount: 8,
          },
        ],
        deltas: {
          east: -8,
          south: -8,
          west: -16,
          north: 32,
        },
      },
    },
  },
  {
    id: 'HK-EX-18',
    title: 'Winning on a replacement tile',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-2',
    sets: [
      {
        type: 'kong',
        kinds: ['dot-5', 'dot-5', 'dot-5', 'dot-5'],
        meld: true,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-6', 'bam-7', 'bam-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['char-2', 'char-2'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-autumn'],
    flags: {
      looseTile: true,
    },
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-KONG-REPLACEMENT',
          faan: 2,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 16,
          },
          {
            from: 'west',
            to: 'east',
            amount: 16,
          },
          {
            from: 'north',
            to: 'east',
            amount: 16,
          },
        ],
        deltas: {
          east: 48,
          south: -16,
          west: -16,
          north: -16,
        },
      },
    },
  },
  {
    id: 'HK-EX-19',
    title: 'Robbing the Kong',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'robbingKong',
    from: 'south',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-west', 'wind-west', 'wind-west'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['dot-7', 'dot-8', 'dot-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-3', 'dot-3'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ROBBING-KONG',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-SEAT-WIND',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'west',
            amount: 16,
          },
          {
            from: 'east',
            to: 'west',
            amount: 8,
          },
          {
            from: 'north',
            to: 'west',
            amount: 8,
          },
        ],
        deltas: {
          east: -8,
          south: -16,
          west: 32,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-20',
    title: 'Concealed, self-drawn, all Chows, no flowers',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-9',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-2', 'bam-3', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-6', 'dot-7', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-CONCEALED',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-ALL-CHOWS',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 4,
      faan: 4,
      limitApplied: false,
      meetsMinimum: true,
      base: 16,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 32,
          },
          {
            from: 'south',
            to: 'north',
            amount: 32,
          },
          {
            from: 'west',
            to: 'north',
            amount: 32,
          },
        ],
        deltas: {
          east: -32,
          south: -32,
          west: -32,
          north: 96,
        },
      },
    },
  },
  {
    id: 'HK-EX-21',
    title: 'All four Flowers',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'east',
    winningTile: 'wind-east',
    sets: [
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['char-6', 'char-6', 'char-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-7', 'bam-8', 'bam-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['wind-east', 'wind-east'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [
      'flower-plum',
      'flower-orchid',
      'flower-chrysanthemum',
      'flower-bamboo',
      'season-summer',
    ],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-FLOWERS',
          faan: 2,
        },
        {
          ruleId: 'HK-FAAN-OWN-SEASON',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 16,
          },
          {
            from: 'west',
            to: 'south',
            amount: 8,
          },
          {
            from: 'north',
            to: 'south',
            amount: 8,
          },
        ],
        deltas: {
          east: -16,
          south: 32,
          west: -8,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-22',
    title: 'The best reading',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    from: 'south',
    winningTile: 'dot-3',
    sets: [
      {
        type: 'pung',
        kinds: ['dot-1', 'dot-1', 'dot-1'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-2', 'dot-2', 'dot-2'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-3', 'dot-3', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['char-7', 'char-7', 'char-7'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['bam-5', 'bam-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-OWN-FLOWER',
          faan: 1,
        },
      ],
      totalFaan: 4,
      faan: 4,
      limitApplied: false,
      meetsMinimum: true,
      base: 16,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'west',
            amount: 32,
          },
          {
            from: 'east',
            to: 'west',
            amount: 16,
          },
          {
            from: 'north',
            to: 'west',
            amount: 16,
          },
        ],
        deltas: {
          east: -16,
          south: -32,
          west: 64,
          north: -16,
        },
      },
    },
  },
  {
    id: 'HK-EX-23',
    title: 'The head bump',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    from: 'south',
    winningTile: 'char-8',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-west', 'wind-west', 'wind-west'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-2', 'bam-3', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-5', 'bam-6', 'bam-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['char-8', 'char-8'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SEAT-WIND',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-NO-BONUS',
          faan: 1,
        },
      ],
      totalFaan: 3,
      faan: 3,
      limitApplied: false,
      meetsMinimum: true,
      base: 8,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'west',
            amount: 16,
          },
          {
            from: 'east',
            to: 'west',
            amount: 8,
          },
          {
            from: 'north',
            to: 'west',
            amount: 8,
          },
        ],
        deltas: {
          east: -8,
          south: -16,
          west: 32,
          north: -8,
        },
      },
    },
  },
  {
    id: 'HK-EX-24',
    title: 'Thirteen Orphans',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    from: 'east',
    winningTile: 'dragon-red',
    sets: [
      {
        type: 'single',
        kinds: [
          'char-1',
          'char-9',
          'bam-1',
          'bam-9',
          'dot-1',
          'dot-9',
          'wind-east',
          'wind-south',
          'wind-west',
          'wind-north',
          'dragon-red',
          'dragon-green',
          'dragon-white',
          'dragon-red',
        ],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-bamboo'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-THIRTEEN-ORPHANS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 256,
          },
          {
            from: 'south',
            to: 'north',
            amount: 128,
          },
          {
            from: 'west',
            to: 'north',
            amount: 128,
          },
        ],
        deltas: {
          east: -256,
          south: -128,
          west: -128,
          north: 512,
        },
      },
    },
  },
  {
    id: 'HK-EX-25',
    title: 'Great four Winds',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'dot-5',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-east', 'wind-east', 'wind-east'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-south', 'wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['wind-west', 'wind-west', 'wind-west'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-5', 'dot-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-GREAT-WINDS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 256,
          },
          {
            from: 'west',
            to: 'south',
            amount: 256,
          },
          {
            from: 'north',
            to: 'south',
            amount: 256,
          },
        ],
        deltas: {
          east: -256,
          south: 768,
          west: -256,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-26',
    title: 'All honors',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'dragon-white',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['wind-south', 'wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dragon-white', 'dragon-white'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-spring'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-ALL-HONOURS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'east',
            amount: 256,
          },
          {
            from: 'south',
            to: 'east',
            amount: 128,
          },
          {
            from: 'north',
            to: 'east',
            amount: 128,
          },
        ],
        deltas: {
          east: 512,
          south: -128,
          west: -256,
          north: -128,
        },
      },
    },
  },
  {
    id: 'HK-EX-27',
    title: 'Nine Gates',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'single',
        kinds: [
          'bam-1',
          'bam-1',
          'bam-1',
          'bam-2',
          'bam-3',
          'bam-4',
          'bam-5',
          'bam-5',
          'bam-6',
          'bam-7',
          'bam-8',
          'bam-9',
          'bam-9',
          'bam-9',
        ],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-NINE-GATES',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 256,
          },
          {
            from: 'south',
            to: 'west',
            amount: 256,
          },
          {
            from: 'north',
            to: 'west',
            amount: 256,
          },
        ],
        deltas: {
          east: -256,
          south: -256,
          west: 768,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-28',
    title: 'Four concealed Pungs',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-4',
    sets: [
      {
        type: 'pung',
        kinds: ['char-2', 'char-2', 'char-2'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-6', 'dot-6', 'dot-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-8', 'bam-8', 'bam-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-FOUR-CONCEALED-PUNGS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 256,
          },
          {
            from: 'west',
            to: 'south',
            amount: 256,
          },
          {
            from: 'north',
            to: 'south',
            amount: 256,
          },
        ],
        deltas: {
          east: -256,
          south: 768,
          west: -256,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-29',
    title: 'Four Pungs, but the discard made one',
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    from: 'west',
    winningTile: 'dot-7',
    sets: [
      {
        type: 'pung',
        kinds: ['char-1', 'char-1', 'char-1'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-4', 'bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-7', 'dot-7', 'dot-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dot-9', 'dot-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-spring'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-ALL-PUNGS',
          faan: 3,
        },
        {
          ruleId: 'HK-FAAN-DRAGON',
          faan: 1,
        },
        {
          ruleId: 'HK-FAAN-CONCEALED',
          faan: 1,
        },
      ],
      totalFaan: 5,
      faan: 5,
      limitApplied: false,
      meetsMinimum: true,
      base: 24,
      settlement: {
        payments: [
          {
            from: 'west',
            to: 'north',
            amount: 48,
          },
          {
            from: 'east',
            to: 'north',
            amount: 24,
          },
          {
            from: 'south',
            to: 'north',
            amount: 24,
          },
        ],
        deltas: {
          east: -24,
          south: -24,
          west: -48,
          north: 96,
        },
      },
    },
  },
  {
    id: 'HK-EX-30',
    title: 'All terminals',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'pung',
        kinds: ['char-1', 'char-1', 'char-1'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['char-9', 'char-9', 'char-9'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['dot-1', 'dot-1', 'dot-1'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['bam-9', 'bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-1', 'bam-1'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-ALL-TERMINALS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 256,
          },
          {
            from: 'west',
            to: 'east',
            amount: 256,
          },
          {
            from: 'north',
            to: 'east',
            amount: 256,
          },
        ],
        deltas: {
          east: 768,
          south: -256,
          west: -256,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-31',
    title: 'All Kongs',
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    from: 'south',
    winningTile: 'bam-3',
    sets: [
      {
        type: 'kong',
        kinds: ['dot-2', 'dot-2', 'dot-2', 'dot-2'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['char-5', 'char-5', 'char-5', 'char-5'],
        meld: true,
        concealed: true,
      },
      {
        type: 'kong',
        kinds: ['bam-8', 'bam-8', 'bam-8', 'bam-8'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red', 'dragon-red'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['bam-3', 'bam-3'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-ALL-KONGS',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'west',
            amount: 256,
          },
          {
            from: 'east',
            to: 'west',
            amount: 128,
          },
          {
            from: 'north',
            to: 'west',
            amount: 128,
          },
        ],
        deltas: {
          east: -128,
          south: -256,
          west: 512,
          north: -128,
        },
      },
    },
  },
  {
    id: 'HK-EX-32',
    title: 'Heavenly Hand',
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-8',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-7', 'dot-7', 'dot-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-2', 'bam-3', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-8', 'bam-8'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {
      heavenly: true,
    },
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-HEAVENLY',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 256,
          },
          {
            from: 'west',
            to: 'east',
            amount: 256,
          },
          {
            from: 'north',
            to: 'east',
            amount: 256,
          },
        ],
        deltas: {
          east: 768,
          south: -256,
          west: -256,
          north: -256,
        },
      },
    },
  },
  {
    id: 'HK-EX-33',
    title: 'Earthly Hand',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    from: 'east',
    winningTile: 'dragon-green',
    sets: [
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-4', 'dot-5', 'dot-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['char-9', 'char-9', 'char-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-6', 'bam-7', 'bam-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['dragon-green', 'dragon-green'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {
      earthly: true,
    },
    expected: {
      lines: [
        {
          ruleId: 'HK-LIMIT-EARTHLY',
          faan: 10,
        },
      ],
      totalFaan: 10,
      faan: 10,
      limitApplied: false,
      meetsMinimum: true,
      base: 128,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 256,
          },
          {
            from: 'west',
            to: 'south',
            amount: 128,
          },
          {
            from: 'north',
            to: 'south',
            amount: 128,
          },
        ],
        deltas: {
          east: -256,
          south: 512,
          west: -128,
          north: -128,
        },
      },
    },
  },
  {
    id: 'HK-EX-34',
    title: 'Below the minimum, self-drawn',
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-4',
    sets: [
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-5', 'bam-6', 'bam-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['dot-1', 'dot-2', 'dot-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-8', 'dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['season-autumn'],
    flags: {},
    expected: {
      lines: [
        {
          ruleId: 'HK-FAAN-SELF-DRAWN',
          faan: 1,
        },
      ],
      totalFaan: 1,
      faan: 1,
      limitApplied: false,
      meetsMinimum: false,
      base: 2,
    },
  },
] as unknown as readonly HkExample[];
