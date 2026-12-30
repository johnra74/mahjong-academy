import { describe, expect, it } from 'vitest';
import { parseShorthand } from './shorthand';

describe('tile shorthand', () => {
  it('reads suits, winds and dragons', () => {
    expect(parseShorthand('c1 b9 d5 E S W N Rd Gd Wd')).toEqual([
      'char-1',
      'bam-9',
      'dot-5',
      'wind-east',
      'wind-south',
      'wind-west',
      'wind-north',
      'dragon-red',
      'dragon-green',
      'dragon-white',
    ]);
    expect(parseShorthand('  ')).toEqual([]);
  });

  it('rejects anything else', () => {
    expect(() => parseShorthand('x1')).toThrow(/Bad tile shorthand "x1"/);
    expect(() => parseShorthand('c0')).toThrow();
  });
});
