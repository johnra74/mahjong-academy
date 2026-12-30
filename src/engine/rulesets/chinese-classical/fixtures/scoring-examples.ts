/**
 * The worked examples of the Rules Reference (docs/rules/chinese-classical.md, "Worked examples"),
 * as data (T137). Each `id` is the example's anchor in the document. The scoring and settlement
 * tests run every one (contract R-5, SC-009), and docExamples.test.ts checks that each example's
 * total and settlement here are the ones the document shows.
 */
import type { Seat, TileKindId } from '@/domain/tiles';
import type { MeldType, WinMethod } from '@/engine/rules/types';

/** A set in the example. `meld`: claimed or declared (a Kong is always declared). */
export interface FixtureSet {
  /** 'single' lists loose concealed tiles, for limit hands that are not four sets and a pair. */
  type: MeldType | 'single';
  kinds: TileKindId[];
  meld: boolean;
  concealed: boolean;
}

export interface ScoringExample {
  id: string;
  title: string;
  uses: string[];
  seatWind: Seat;
  roundWind: Seat;
  winBy: WinMethod;
  winningTile: TileKindId;
  sets: FixtureSet[];
  bonus: TileKindId[];
  flags: Record<string, boolean>;
  /** The id of the shape limit hand the hand forms, if any. */
  limitHand?: string;
  /** Each loser's score, given, or their hand to score. */
  losers: Partial<Record<Seat, number | { sets: FixtureSet[]; bonus: TileKindId[] }>>;
  expected: {
    lines: { ruleId: string; points?: number; doubles?: number }[];
    basePoints: number;
    totalDoubles: number;
    finalScore: number;
    settlement: {
      payments: { from: Seat; to: Seat; amount: number }[];
      deltas: Record<Seat, number>;
    };
  };
}

export const SCORING_EXAMPLES = [
  {
    id: 'CC-EX-01',
    title: 'The plainest win',
    uses: ['CC-SCORE-MAHJONG', 'CC-SCORE-CHOW'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-1',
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
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 20,
      totalDoubles: 0,
      finalScore: 20,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 40,
          },
          {
            from: 'west',
            to: 'south',
            amount: 20,
          },
          {
            from: 'north',
            to: 'south',
            amount: 20,
          },
        ],
        deltas: {
          east: -40,
          south: 80,
          west: -20,
          north: -20,
        },
      },
    },
  },
  {
    id: 'CC-EX-02',
    title: 'Self-draw and a single wait',
    uses: ['CC-SCORE-SELF-DRAW', 'CC-SCORE-SINGLE-WAIT'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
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
        kinds: ['dot-7', 'dot-8', 'dot-9'],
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
        kinds: ['bam-5', 'bam-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-SINGLE-WAIT',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 24,
      totalDoubles: 0,
      finalScore: 24,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 48,
          },
          {
            from: 'south',
            to: 'west',
            amount: 24,
          },
          {
            from: 'north',
            to: 'west',
            amount: 24,
          },
        ],
        deltas: {
          east: -48,
          south: -24,
          west: 96,
          north: -24,
        },
      },
    },
  },
  {
    id: 'CC-EX-03',
    title: 'Pungs of simples, exposed and concealed',
    uses: ['CC-SCORE-PUNG'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['dot-3', 'dot-3', 'dot-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pung',
        kinds: ['bam-6', 'bam-6', 'bam-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 4,
      west: 2,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 26,
      totalDoubles: 0,
      finalScore: 26,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 52,
          },
          {
            from: 'west',
            to: 'south',
            amount: 26,
          },
          {
            from: 'north',
            to: 'south',
            amount: 26,
          },
          {
            from: 'west',
            to: 'east',
            amount: 4,
          },
          {
            from: 'north',
            to: 'east',
            amount: 8,
          },
          {
            from: 'north',
            to: 'west',
            amount: 2,
          },
        ],
        deltas: {
          east: -40,
          south: 104,
          west: -28,
          north: -36,
        },
      },
    },
  },
  {
    id: 'CC-EX-04',
    title: 'Pungs of terminals',
    uses: ['CC-SCORE-PUNG'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-2',
    sets: [
      {
        type: 'pung',
        kinds: ['char-1', 'char-1', 'char-1'],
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
        type: 'chow',
        kinds: ['dot-2', 'dot-3', 'dot-4'],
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
        kinds: ['char-5', 'char-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 8,
      south: 4,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 8,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 32,
      totalDoubles: 0,
      finalScore: 32,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 64,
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
          {
            from: 'south',
            to: 'east',
            amount: 8,
          },
          {
            from: 'west',
            to: 'east',
            amount: 16,
          },
          {
            from: 'west',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -40,
          south: -36,
          west: -52,
          north: 128,
        },
      },
    },
  },
  {
    id: 'CC-EX-05',
    title: 'A Pung of a wind that is not yours',
    uses: ['CC-SCORE-PUNG'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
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
        kinds: ['char-7', 'char-8', 'char-9'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['dot-2', 'dot-2'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 6,
      north: 2,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 24,
      totalDoubles: 0,
      finalScore: 24,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 48,
          },
          {
            from: 'south',
            to: 'west',
            amount: 24,
          },
          {
            from: 'north',
            to: 'west',
            amount: 24,
          },
          {
            from: 'east',
            to: 'south',
            amount: 12,
          },
          {
            from: 'east',
            to: 'north',
            amount: 4,
          },
          {
            from: 'north',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -64,
          south: -8,
          west: 96,
          north: -24,
        },
      },
    },
  },
  {
    id: 'CC-EX-06',
    title: 'Kongs of simples',
    uses: ['CC-SCORE-KONG'],
    seatWind: 'north',
    roundWind: 'south',
    winBy: 'discard',
    winningTile: 'bam-5',
    sets: [
      {
        type: 'kong',
        kinds: ['char-4', 'char-4', 'char-4', 'char-4'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['dot-7', 'dot-7', 'dot-7', 'dot-7'],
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
        kinds: ['bam-5', 'bam-6', 'bam-7'],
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
    losers: {
      east: 0,
      south: 10,
      west: 4,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-KONG',
          points: 8,
        },
        {
          ruleId: 'CC-SCORE-KONG',
          points: 16,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 44,
      totalDoubles: 0,
      finalScore: 44,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 88,
          },
          {
            from: 'south',
            to: 'north',
            amount: 44,
          },
          {
            from: 'west',
            to: 'north',
            amount: 44,
          },
          {
            from: 'east',
            to: 'south',
            amount: 20,
          },
          {
            from: 'east',
            to: 'west',
            amount: 8,
          },
          {
            from: 'west',
            to: 'south',
            amount: 6,
          },
        ],
        deltas: {
          east: -116,
          south: -18,
          west: -42,
          north: 176,
        },
      },
    },
  },
  {
    id: 'CC-EX-07',
    title: 'Kongs of terminals and honours',
    uses: ['CC-SCORE-KONG', 'CC-SCORE-SELF-DRAW'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-2',
    sets: [
      {
        type: 'kong',
        kinds: ['char-9', 'char-9', 'char-9', 'char-9'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['wind-west', 'wind-west', 'wind-west', 'wind-west'],
        meld: true,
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
        kinds: ['dot-5', 'dot-6', 'dot-7'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pair',
        kinds: ['char-3', 'char-3'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      west: 0,
      north: 8,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-KONG',
          points: 16,
        },
        {
          ruleId: 'CC-SCORE-KONG',
          points: 32,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 70,
      totalDoubles: 0,
      finalScore: 70,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 140,
          },
          {
            from: 'west',
            to: 'south',
            amount: 70,
          },
          {
            from: 'north',
            to: 'south',
            amount: 70,
          },
          {
            from: 'east',
            to: 'north',
            amount: 16,
          },
          {
            from: 'west',
            to: 'north',
            amount: 8,
          },
        ],
        deltas: {
          east: -156,
          south: 280,
          west: -78,
          north: -46,
        },
      },
    },
  },
  {
    id: 'CC-EX-08',
    title: 'A pair of Dragons',
    uses: ['CC-SCORE-PAIR-VALUE'],
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-1',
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
        kinds: ['char-6', 'char-7', 'char-8'],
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
    flags: {},
    losers: {
      south: 0,
      west: 4,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PAIR-VALUE',
          points: 2,
        },
      ],
      basePoints: 22,
      totalDoubles: 0,
      finalScore: 22,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 44,
          },
          {
            from: 'west',
            to: 'east',
            amount: 44,
          },
          {
            from: 'north',
            to: 'east',
            amount: 44,
          },
          {
            from: 'south',
            to: 'west',
            amount: 4,
          },
          {
            from: 'north',
            to: 'west',
            amount: 4,
          },
        ],
        deltas: {
          east: 132,
          south: -48,
          west: -36,
          north: -48,
        },
      },
    },
  },
  {
    id: 'CC-EX-09',
    title: 'A pair of your seat wind',
    uses: ['CC-SCORE-PAIR-VALUE'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-2',
    sets: [
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-6', 'char-7', 'char-8'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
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
        type: 'pair',
        kinds: ['wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 2,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PAIR-VALUE',
          points: 2,
        },
      ],
      basePoints: 22,
      totalDoubles: 0,
      finalScore: 22,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 44,
          },
          {
            from: 'west',
            to: 'south',
            amount: 22,
          },
          {
            from: 'north',
            to: 'south',
            amount: 22,
          },
          {
            from: 'west',
            to: 'east',
            amount: 4,
          },
          {
            from: 'north',
            to: 'east',
            amount: 4,
          },
        ],
        deltas: {
          east: -36,
          south: 88,
          west: -26,
          north: -26,
        },
      },
    },
  },
  {
    id: 'CC-EX-10',
    title: 'A pair of the prevailing wind',
    uses: ['CC-SCORE-PAIR-VALUE'],
    seatWind: 'west',
    roundWind: 'south',
    winBy: 'discard',
    winningTile: 'char-3',
    sets: [
      {
        type: 'chow',
        kinds: ['char-3', 'char-4', 'char-5'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-7', 'bam-8', 'bam-9'],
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
        kinds: ['dot-5', 'dot-6', 'dot-7'],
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
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PAIR-VALUE',
          points: 2,
        },
      ],
      basePoints: 22,
      totalDoubles: 0,
      finalScore: 22,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 44,
          },
          {
            from: 'south',
            to: 'west',
            amount: 22,
          },
          {
            from: 'north',
            to: 'west',
            amount: 22,
          },
        ],
        deltas: {
          east: -44,
          south: -22,
          west: 88,
          north: -22,
        },
      },
    },
  },
  {
    id: 'CC-EX-11',
    title: 'A double-wind pair',
    uses: ['CC-SCORE-PAIR-VALUE'],
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-1',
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
        kinds: ['dot-6', 'dot-7', 'dot-8'],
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
    bonus: [],
    flags: {},
    losers: {
      south: 0,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PAIR-VALUE',
          points: 4,
        },
      ],
      basePoints: 24,
      totalDoubles: 0,
      finalScore: 24,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 48,
          },
          {
            from: 'west',
            to: 'east',
            amount: 48,
          },
          {
            from: 'north',
            to: 'east',
            amount: 48,
          },
        ],
        deltas: {
          east: 144,
          south: -48,
          west: -48,
          north: -48,
        },
      },
    },
  },
  {
    id: 'CC-EX-12',
    title: 'Flowers and Seasons that are not yours',
    uses: ['CC-SCORE-BONUS-TILE'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-7', 'char-8', 'char-9'],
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
        kinds: ['char-6', 'char-6'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum', 'season-summer'],
    flags: {},
    losers: {
      east: 4,
      south: 4,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
      ],
      basePoints: 28,
      totalDoubles: 0,
      finalScore: 28,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 56,
          },
          {
            from: 'south',
            to: 'north',
            amount: 28,
          },
          {
            from: 'west',
            to: 'north',
            amount: 28,
          },
          {
            from: 'west',
            to: 'east',
            amount: 8,
          },
          {
            from: 'west',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -48,
          south: -24,
          west: -40,
          north: 112,
        },
      },
    },
  },
  {
    id: 'CC-EX-13',
    title: 'A Pung of Dragons',
    uses: ['CC-DOUBLE-DRAGON'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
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
        type: 'chow',
        kinds: ['dot-3', 'dot-4', 'dot-5'],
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
    flags: {},
    losers: {
      east: 0,
      west: 2,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-DRAGON',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 96,
          },
          {
            from: 'west',
            to: 'south',
            amount: 48,
          },
          {
            from: 'north',
            to: 'south',
            amount: 48,
          },
          {
            from: 'east',
            to: 'west',
            amount: 4,
          },
          {
            from: 'north',
            to: 'west',
            amount: 2,
          },
        ],
        deltas: {
          east: -100,
          south: 192,
          west: -42,
          north: -50,
        },
      },
    },
  },
  {
    id: 'CC-EX-14',
    title: 'A Pung of your seat wind',
    uses: ['CC-DOUBLE-SEAT-WIND'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-2',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-north', 'wind-north', 'wind-north'],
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
        type: 'pair',
        kinds: ['bam-4', 'bam-4'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 4,
      south: 0,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 8,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-SEAT-WIND',
          doubles: 1,
        },
      ],
      basePoints: 28,
      totalDoubles: 1,
      finalScore: 56,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 112,
          },
          {
            from: 'south',
            to: 'north',
            amount: 56,
          },
          {
            from: 'west',
            to: 'north',
            amount: 56,
          },
          {
            from: 'south',
            to: 'east',
            amount: 8,
          },
          {
            from: 'west',
            to: 'east',
            amount: 8,
          },
        ],
        deltas: {
          east: -96,
          south: -64,
          west: -64,
          north: 224,
        },
      },
    },
  },
  {
    id: 'CC-EX-15',
    title: 'A Pung of the prevailing wind',
    uses: ['CC-DOUBLE-PREVAILING-WIND'],
    seatWind: 'west',
    roundWind: 'south',
    winBy: 'discard',
    winningTile: 'bam-3',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-south', 'wind-south', 'wind-south'],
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
        kinds: ['bam-6', 'bam-7', 'bam-8'],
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
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 4,
      north: 2,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-PREVAILING-WIND',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 96,
          },
          {
            from: 'south',
            to: 'west',
            amount: 48,
          },
          {
            from: 'north',
            to: 'west',
            amount: 48,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'east',
            to: 'north',
            amount: 4,
          },
          {
            from: 'north',
            to: 'south',
            amount: 2,
          },
        ],
        deltas: {
          east: -108,
          south: -38,
          west: 192,
          north: -46,
        },
      },
    },
  },
  {
    id: 'CC-EX-16',
    title: 'A double-wind Pung counts twice',
    uses: ['CC-DOUBLE-SEAT-WIND', 'CC-DOUBLE-PREVAILING-WIND'],
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-east', 'wind-east', 'wind-east'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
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
        kinds: ['dot-2', 'dot-2'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      south: 0,
      west: 0,
      north: 4,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 8,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-SEAT-WIND',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-PREVAILING-WIND',
          doubles: 1,
        },
      ],
      basePoints: 30,
      totalDoubles: 2,
      finalScore: 120,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 240,
          },
          {
            from: 'west',
            to: 'east',
            amount: 240,
          },
          {
            from: 'north',
            to: 'east',
            amount: 240,
          },
          {
            from: 'south',
            to: 'north',
            amount: 4,
          },
          {
            from: 'west',
            to: 'north',
            amount: 4,
          },
        ],
        deltas: {
          east: 720,
          south: -244,
          west: -244,
          north: -232,
        },
      },
    },
  },
  {
    id: 'CC-EX-17',
    title: 'Your own Flower and your own Season',
    uses: ['CC-DOUBLE-OWN-FLOWER', 'CC-DOUBLE-OWN-SEASON', 'CC-SCORE-BONUS-TILE'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-1',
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
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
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
        kinds: ['char-7', 'char-7'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-chrysanthemum', 'season-autumn', 'flower-plum'],
    flags: {},
    losers: {
      east: 4,
      south: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-DOUBLE-OWN-FLOWER',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-OWN-SEASON',
          doubles: 1,
        },
      ],
      basePoints: 32,
      totalDoubles: 2,
      finalScore: 128,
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
            amount: 128,
          },
          {
            from: 'north',
            to: 'west',
            amount: 128,
          },
          {
            from: 'south',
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
          east: -240,
          south: -136,
          west: 512,
          north: -136,
        },
      },
    },
  },
  {
    id: 'CC-EX-18',
    title: 'All four Flowers',
    uses: ['CC-DOUBLE-ALL-FLOWERS', 'CC-DOUBLE-OWN-FLOWER'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-7', 'char-8', 'char-9'],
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
        kinds: ['dot-6', 'dot-6'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: ['flower-plum', 'flower-orchid', 'flower-chrysanthemum', 'flower-bamboo'],
    flags: {},
    losers: {
      east: 0,
      south: 0,
      west: 4,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-DOUBLE-OWN-FLOWER',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-ALL-FLOWERS',
          doubles: 1,
        },
      ],
      basePoints: 36,
      totalDoubles: 2,
      finalScore: 144,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 288,
          },
          {
            from: 'south',
            to: 'north',
            amount: 144,
          },
          {
            from: 'west',
            to: 'north',
            amount: 144,
          },
          {
            from: 'east',
            to: 'west',
            amount: 8,
          },
          {
            from: 'south',
            to: 'west',
            amount: 4,
          },
        ],
        deltas: {
          east: -296,
          south: -148,
          west: -132,
          north: 576,
        },
      },
    },
  },
  {
    id: 'CC-EX-19',
    title: 'All four Seasons',
    uses: ['CC-DOUBLE-ALL-SEASONS', 'CC-DOUBLE-OWN-SEASON'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-2',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-2', 'bam-3', 'bam-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-5', 'bam-6', 'bam-7'],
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
        kinds: ['char-6', 'char-7', 'char-8'],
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
    bonus: ['season-spring', 'season-summer', 'season-autumn', 'season-winter'],
    flags: {},
    losers: {
      east: 8,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-BONUS-TILE',
          points: 4,
        },
        {
          ruleId: 'CC-DOUBLE-OWN-SEASON',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-ALL-SEASONS',
          doubles: 1,
        },
      ],
      basePoints: 36,
      totalDoubles: 2,
      finalScore: 144,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 288,
          },
          {
            from: 'west',
            to: 'south',
            amount: 144,
          },
          {
            from: 'north',
            to: 'south',
            amount: 144,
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
          east: -256,
          south: 576,
          west: -160,
          north: -160,
        },
      },
    },
  },
  {
    id: 'CC-EX-20',
    title: 'All Pungs',
    uses: ['CC-DOUBLE-ALL-PUNGS', 'CC-SCORE-PUNG'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-1',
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
        kinds: ['dot-8', 'dot-8', 'dot-8'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-1', 'dot-1', 'dot-1'],
        meld: false,
        concealed: true,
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
    losers: {
      east: 0,
      south: 4,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-DOUBLE-ALL-PUNGS',
          doubles: 1,
        },
      ],
      basePoints: 32,
      totalDoubles: 1,
      finalScore: 64,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 128,
          },
          {
            from: 'south',
            to: 'west',
            amount: 64,
          },
          {
            from: 'north',
            to: 'west',
            amount: 64,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'north',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -136,
          south: -52,
          west: 256,
          north: -68,
        },
      },
    },
  },
  {
    id: 'CC-EX-21',
    title: 'A fully concealed hand',
    uses: ['CC-DOUBLE-CONCEALED'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-3',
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
        kinds: ['bam-3', 'bam-4', 'bam-5'],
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
        type: 'pair',
        kinds: ['bam-9', 'bam-9'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 0,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-DOUBLE-CONCEALED',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 96,
          },
          {
            from: 'south',
            to: 'north',
            amount: 48,
          },
          {
            from: 'west',
            to: 'north',
            amount: 48,
          },
        ],
        deltas: {
          east: -96,
          south: -48,
          west: -48,
          north: 192,
        },
      },
    },
  },
  {
    id: 'CC-EX-22',
    title: 'One suit plus honours',
    uses: ['CC-DOUBLE-ONE-SUIT-HONOURS', 'CC-DOUBLE-DRAGON'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'pung',
        kinds: ['dragon-white', 'dragon-white', 'dragon-white'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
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
        kinds: ['bam-6', 'bam-7', 'bam-8'],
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
    losers: {
      east: 8,
      south: 0,
      north: 2,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-DRAGON',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-ONE-SUIT-HONOURS',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 2,
      finalScore: 96,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 192,
          },
          {
            from: 'south',
            to: 'west',
            amount: 96,
          },
          {
            from: 'north',
            to: 'west',
            amount: 96,
          },
          {
            from: 'south',
            to: 'east',
            amount: 16,
          },
          {
            from: 'north',
            to: 'east',
            amount: 12,
          },
          {
            from: 'south',
            to: 'north',
            amount: 2,
          },
        ],
        deltas: {
          east: -164,
          south: -114,
          west: 384,
          north: -106,
        },
      },
    },
  },
  {
    id: 'CC-EX-23',
    title: 'One suit only',
    uses: ['CC-DOUBLE-ONE-SUIT'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-1',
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
        type: 'chow',
        kinds: ['dot-7', 'dot-8', 'dot-9'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dot-2', 'dot-2', 'dot-2'],
        meld: true,
        concealed: false,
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
    losers: {
      east: 0,
      south: 4,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-DOUBLE-ONE-SUIT',
          doubles: 3,
        },
      ],
      basePoints: 22,
      totalDoubles: 3,
      finalScore: 176,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 352,
          },
          {
            from: 'south',
            to: 'north',
            amount: 176,
          },
          {
            from: 'west',
            to: 'north',
            amount: 176,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'west',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -360,
          south: -164,
          west: -180,
          north: 704,
        },
      },
    },
  },
  {
    id: 'CC-EX-24',
    title: 'Winning on the last tile of the wall',
    uses: ['CC-DOUBLE-LAST-TILE', 'CC-SCORE-SELF-DRAW'],
    seatWind: 'south',
    roundWind: 'west',
    winBy: 'selfDraw',
    winningTile: 'char-2',
    sets: [
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['char-5', 'char-6', 'char-7'],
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
        type: 'pung',
        kinds: ['bam-6', 'bam-6', 'bam-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['char-1', 'char-1'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {
      lastTile: true,
    },
    losers: {
      east: 0,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-DOUBLE-LAST-TILE',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 96,
          },
          {
            from: 'west',
            to: 'south',
            amount: 48,
          },
          {
            from: 'north',
            to: 'south',
            amount: 48,
          },
        ],
        deltas: {
          east: -96,
          south: 192,
          west: -48,
          north: -48,
        },
      },
    },
  },
  {
    id: 'CC-EX-25',
    title: 'Winning on a loose tile',
    uses: ['CC-DOUBLE-LOOSE-TILE', 'CC-SCORE-KONG', 'CC-SCORE-SELF-DRAW'],
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'kong',
        kinds: ['char-8', 'char-8', 'char-8', 'char-8'],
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
        kinds: ['bam-4', 'bam-5', 'bam-6'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['dot-6', 'dot-7', 'dot-8'],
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
    flags: {
      looseTile: true,
    },
    losers: {
      south: 0,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-KONG',
          points: 16,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-DOUBLE-LOOSE-TILE',
          doubles: 1,
        },
      ],
      basePoints: 38,
      totalDoubles: 1,
      finalScore: 76,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 152,
          },
          {
            from: 'west',
            to: 'east',
            amount: 152,
          },
          {
            from: 'north',
            to: 'east',
            amount: 152,
          },
        ],
        deltas: {
          east: 456,
          south: -152,
          west: -152,
          north: -152,
        },
      },
    },
  },
  {
    id: 'CC-EX-26',
    title: 'Robbing the Kong',
    uses: ['CC-DOUBLE-ROBBING-KONG', 'CC-SCORE-SINGLE-WAIT'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'robbingKong',
    winningTile: 'char-5',
    sets: [
      {
        type: 'chow',
        kinds: ['char-4', 'char-5', 'char-6'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['bam-7', 'bam-8', 'bam-9'],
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
        kinds: ['dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      south: 2,
      north: 4,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SINGLE-WAIT',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-PAIR-VALUE',
          points: 2,
        },
        {
          ruleId: 'CC-DOUBLE-ROBBING-KONG',
          doubles: 1,
        },
      ],
      basePoints: 24,
      totalDoubles: 1,
      finalScore: 48,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 96,
          },
          {
            from: 'south',
            to: 'west',
            amount: 48,
          },
          {
            from: 'north',
            to: 'west',
            amount: 48,
          },
          {
            from: 'east',
            to: 'south',
            amount: 4,
          },
          {
            from: 'east',
            to: 'north',
            amount: 8,
          },
          {
            from: 'south',
            to: 'north',
            amount: 2,
          },
        ],
        deltas: {
          east: -108,
          south: -46,
          west: 192,
          north: -38,
        },
      },
    },
  },
  {
    id: 'CC-EX-27',
    title: 'Doubles reach the limit',
    uses: ['CC-LIMIT', 'CC-DOUBLE-ONE-SUIT', 'CC-DOUBLE-ALL-PUNGS', 'CC-DOUBLE-CONCEALED'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['char-1', 'char-1', 'char-1'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['char-3', 'char-3', 'char-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['char-5', 'char-5', 'char-5'],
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
        type: 'pair',
        kinds: ['char-7', 'char-7'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    losers: {
      east: 0,
      west: 4,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-SELF-DRAW',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 8,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 4,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 8,
        },
        {
          ruleId: 'CC-DOUBLE-ALL-PUNGS',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-CONCEALED',
          doubles: 1,
        },
        {
          ruleId: 'CC-DOUBLE-ONE-SUIT',
          doubles: 3,
        },
      ],
      basePoints: 46,
      totalDoubles: 5,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 2000,
          },
          {
            from: 'west',
            to: 'south',
            amount: 1000,
          },
          {
            from: 'north',
            to: 'south',
            amount: 1000,
          },
          {
            from: 'east',
            to: 'west',
            amount: 8,
          },
          {
            from: 'north',
            to: 'west',
            amount: 4,
          },
        ],
        deltas: {
          east: -2008,
          south: 4000,
          west: -988,
          north: -1004,
        },
      },
    },
  },
  {
    id: 'CC-EX-28',
    title: 'Thirteen Orphans',
    uses: ['CC-LIMIT-THIRTEEN-ORPHANS', 'CC-LIMIT'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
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
    bonus: [],
    flags: {},
    limitHand: 'thirteenOrphans',
    losers: {
      east: 0,
      south: 4,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-THIRTEEN-ORPHANS',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 2000,
          },
          {
            from: 'south',
            to: 'west',
            amount: 1000,
          },
          {
            from: 'north',
            to: 'west',
            amount: 1000,
          },
          {
            from: 'east',
            to: 'south',
            amount: 8,
          },
          {
            from: 'north',
            to: 'south',
            amount: 4,
          },
        ],
        deltas: {
          east: -2008,
          south: -988,
          west: 4000,
          north: -1004,
        },
      },
    },
  },
  {
    id: 'CC-EX-29',
    title: 'Heavenly Hand',
    uses: ['CC-LIMIT-HEAVENLY', 'CC-LIMIT'],
    seatWind: 'east',
    roundWind: 'east',
    winBy: 'selfDraw',
    winningTile: 'char-1',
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
        kinds: ['bam-5', 'bam-5'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {
      heavenly: true,
    },
    losers: {
      south: 0,
      west: 0,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-HEAVENLY',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'south',
            to: 'east',
            amount: 2000,
          },
          {
            from: 'west',
            to: 'east',
            amount: 2000,
          },
          {
            from: 'north',
            to: 'east',
            amount: 2000,
          },
        ],
        deltas: {
          east: 6000,
          south: -2000,
          west: -2000,
          north: -2000,
        },
      },
    },
  },
  {
    id: 'CC-EX-30',
    title: 'Earthly Hand',
    uses: ['CC-LIMIT-EARTHLY', 'CC-LIMIT'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-2',
    sets: [
      {
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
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
        kinds: ['bam-3', 'bam-4', 'bam-5'],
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
        kinds: ['wind-west', 'wind-west'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {
      earthly: true,
    },
    losers: {
      east: 0,
      south: 0,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-EARTHLY',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 2000,
          },
          {
            from: 'south',
            to: 'north',
            amount: 1000,
          },
          {
            from: 'west',
            to: 'north',
            amount: 1000,
          },
        ],
        deltas: {
          east: -2000,
          south: -1000,
          west: -1000,
          north: 4000,
        },
      },
    },
  },
  {
    id: 'CC-EX-31',
    title: 'Four Kongs',
    uses: ['CC-LIMIT-FOUR-KONGS', 'CC-LIMIT'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'dot-9',
    sets: [
      {
        type: 'kong',
        kinds: ['char-2', 'char-2', 'char-2', 'char-2'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['bam-7', 'bam-7', 'bam-7', 'bam-7'],
        meld: true,
        concealed: false,
      },
      {
        type: 'kong',
        kinds: ['dot-4', 'dot-4', 'dot-4', 'dot-4'],
        meld: true,
        concealed: true,
      },
      {
        type: 'kong',
        kinds: ['dragon-green', 'dragon-green', 'dragon-green', 'dragon-green'],
        meld: true,
        concealed: false,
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
    limitHand: 'fourKongs',
    losers: {
      east: 0,
      west: 8,
      north: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-FOUR-KONGS',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 2000,
          },
          {
            from: 'west',
            to: 'south',
            amount: 1000,
          },
          {
            from: 'north',
            to: 'south',
            amount: 1000,
          },
          {
            from: 'east',
            to: 'west',
            amount: 16,
          },
          {
            from: 'north',
            to: 'west',
            amount: 8,
          },
        ],
        deltas: {
          east: -2016,
          south: 4000,
          west: -976,
          north: -1008,
        },
      },
    },
  },
  {
    id: 'CC-EX-32',
    title: 'All Honours',
    uses: ['CC-LIMIT-ALL-HONOURS', 'CC-LIMIT'],
    seatWind: 'west',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'wind-south',
    sets: [
      {
        type: 'pung',
        kinds: ['wind-east', 'wind-east', 'wind-east'],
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
        type: 'pung',
        kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
        meld: false,
        concealed: true,
      },
      {
        type: 'pung',
        kinds: ['dragon-white', 'dragon-white', 'dragon-white'],
        meld: true,
        concealed: false,
      },
      {
        type: 'pair',
        kinds: ['wind-south', 'wind-south'],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    limitHand: 'allHonours',
    losers: {
      east: 0,
      south: 0,
      north: 2,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-ALL-HONOURS',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'west',
            amount: 2000,
          },
          {
            from: 'south',
            to: 'west',
            amount: 1000,
          },
          {
            from: 'north',
            to: 'west',
            amount: 1000,
          },
          {
            from: 'east',
            to: 'north',
            amount: 4,
          },
          {
            from: 'south',
            to: 'north',
            amount: 2,
          },
        ],
        deltas: {
          east: -2004,
          south: -1002,
          west: 4000,
          north: -994,
        },
      },
    },
  },
  {
    id: 'CC-EX-33',
    title: 'Nine Gates',
    uses: ['CC-LIMIT-NINE-GATES', 'CC-LIMIT'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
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
          'bam-6',
          'bam-7',
          'bam-8',
          'bam-9',
          'bam-9',
          'bam-9',
          'bam-5',
        ],
        meld: false,
        concealed: true,
      },
    ],
    bonus: [],
    flags: {},
    limitHand: 'nineGates',
    losers: {
      east: 0,
      south: 0,
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-LIMIT-NINE-GATES',
        },
      ],
      basePoints: 0,
      totalDoubles: 0,
      finalScore: 1000,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 2000,
          },
          {
            from: 'south',
            to: 'north',
            amount: 1000,
          },
          {
            from: 'west',
            to: 'north',
            amount: 1000,
          },
        ],
        deltas: {
          east: -2000,
          south: -1000,
          west: -1000,
          north: 4000,
        },
      },
    },
  },
  {
    id: 'CC-EX-34',
    title: 'The losers score their own hands',
    uses: ['CC-SCORE-LOSERS', 'CC-SETTLE-LOSERS', 'CC-SETTLE-DEALER-DOUBLE'],
    seatWind: 'south',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'char-1',
    sets: [
      {
        type: 'pung',
        kinds: ['bam-4', 'bam-4', 'bam-4'],
        meld: true,
        concealed: false,
      },
      {
        type: 'chow',
        kinds: ['char-1', 'char-2', 'char-3'],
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
        kinds: ['char-6', 'char-7', 'char-8'],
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
    bonus: [],
    flags: {},
    losers: {
      east: {
        sets: [
          {
            type: 'pung',
            kinds: ['dragon-red', 'dragon-red', 'dragon-red'],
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
        bonus: ['flower-plum'],
      },
      west: {
        sets: [
          {
            type: 'pung',
            kinds: ['dot-9', 'dot-9', 'dot-9'],
            meld: true,
            concealed: false,
          },
          {
            type: 'pung',
            kinds: ['char-3', 'char-3', 'char-3'],
            meld: false,
            concealed: true,
          },
        ],
        bonus: [],
      },
      north: {
        sets: [],
        bonus: [],
      },
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-PUNG',
          points: 2,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 22,
      totalDoubles: 0,
      finalScore: 22,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'south',
            amount: 44,
          },
          {
            from: 'west',
            to: 'south',
            amount: 22,
          },
          {
            from: 'north',
            to: 'south',
            amount: 22,
          },
          {
            from: 'west',
            to: 'east',
            amount: 112,
          },
          {
            from: 'north',
            to: 'east',
            amount: 128,
          },
          {
            from: 'north',
            to: 'west',
            amount: 8,
          },
        ],
        deltas: {
          east: 196,
          south: 88,
          west: -126,
          north: -158,
        },
      },
    },
  },
  {
    id: 'CC-EX-35',
    title: "A loser's score is capped too",
    uses: ['CC-LIMIT', 'CC-SCORE-LOSERS'],
    seatWind: 'north',
    roundWind: 'east',
    winBy: 'discard',
    winningTile: 'bam-1',
    sets: [
      {
        type: 'chow',
        kinds: ['bam-1', 'bam-2', 'bam-3'],
        meld: false,
        concealed: true,
      },
      {
        type: 'chow',
        kinds: ['bam-4', 'bam-5', 'bam-6'],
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
        type: 'chow',
        kinds: ['char-2', 'char-3', 'char-4'],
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
    losers: {
      east: 0,
      south: {
        sets: [
          {
            type: 'kong',
            kinds: ['dragon-red', 'dragon-red', 'dragon-red', 'dragon-red'],
            meld: true,
            concealed: true,
          },
          {
            type: 'kong',
            kinds: ['dragon-green', 'dragon-green', 'dragon-green', 'dragon-green'],
            meld: true,
            concealed: true,
          },
        ],
        bonus: ['flower-orchid', 'season-summer'],
      },
      west: 0,
    },
    expected: {
      lines: [
        {
          ruleId: 'CC-SCORE-MAHJONG',
          points: 20,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
        {
          ruleId: 'CC-SCORE-CHOW',
          points: 0,
        },
      ],
      basePoints: 20,
      totalDoubles: 0,
      finalScore: 20,
      settlement: {
        payments: [
          {
            from: 'east',
            to: 'north',
            amount: 40,
          },
          {
            from: 'south',
            to: 'north',
            amount: 20,
          },
          {
            from: 'west',
            to: 'north',
            amount: 20,
          },
          {
            from: 'east',
            to: 'south',
            amount: 2000,
          },
          {
            from: 'west',
            to: 'south',
            amount: 1000,
          },
        ],
        deltas: {
          east: -2040,
          south: 2980,
          west: -1020,
          north: 80,
        },
      },
    },
  },
] as unknown as readonly ScoringExample[];
