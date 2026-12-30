import { describe, expect, it } from 'vitest';
import { chineseClassical as rules } from '../rulesets/chinese-classical';
import { dealHand } from './deal';
import { isHandState, tilesOf } from './session';

const hand = () => dealHand({ seed: 7, dealer: 'east', roundWind: 'east' }, rules);

describe('isHandState (saved practice hands)', () => {
  it('accepts a dealt hand', () => {
    expect(isHandState(hand())).toBe(true);
    expect(tilesOf(hand())).toHaveLength(144);
  });

  it('rejects anything malformed or missing tiles', () => {
    const cases: [string, (h: Record<string, unknown>) => unknown][] = [
      ['not an object', () => 'x'],
      ['bad phase', (h) => ({ ...h, phase: 'nap' })],
      ['bad turn', (h) => ({ ...h, turn: 'up' })],
      ['bad wall', (h) => ({ ...h, wall: { live: [1], loose: [] } })],
      ['no history', (h) => ({ ...h, history: null })],
      ['missing seat', (h) => ({ ...h, players: { ...(h.players as object), north: null } })],
      [
        'bad meld',
        (h) => {
          const c = structuredClone(h) as unknown as ReturnType<typeof hand>;
          c.players.east.melds.push({ tiles: 'x' } as never);
          return c;
        },
      ],
      [
        'bad taken',
        (h) => {
          const c = structuredClone(h) as unknown as ReturnType<typeof hand>;
          (c.players.east as { taken: unknown }).taken = 'x';
          return c;
        },
      ],
      [
        'a tile too many',
        (h) => {
          const c = structuredClone(h) as unknown as ReturnType<typeof hand>;
          c.players.east.concealed.push(c.players.east.concealed[0] as never);
          return c;
        },
      ],
      [
        'an unknown tile',
        (h) => {
          const c = structuredClone(h) as unknown as ReturnType<typeof hand>;
          c.players.east.concealed[0] = 'joker#0' as never;
          return c;
        },
      ],
    ];
    for (const [name, make] of cases) {
      expect(isHandState(make(hand() as unknown as Record<string, unknown>)), name).toBe(false);
    }
  });
});
