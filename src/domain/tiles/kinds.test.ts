import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TILE_KINDS, getKind } from './kinds';
import type { TileKindId } from './kinds';

const by = (pred: (k: (typeof TILE_KINDS)[number]) => boolean) => TILE_KINDS.filter(pred);
const sumCopies = (kinds: readonly { copies: number }[]) => kinds.reduce((n, k) => n + k.copies, 0);

describe('TILE_KINDS (contract R-1, SC-003)', () => {
  it('has exactly 42 kinds with unique ids', () => {
    expect(TILE_KINDS).toHaveLength(42);
    expect(new Set(TILE_KINDS.map((k) => k.id)).size).toBe(42);
  });

  it('Σ copies = 144, split 108 suit / 16 wind / 12 dragon / 4 flower / 4 season', () => {
    expect(sumCopies(TILE_KINDS)).toBe(144);
    expect(sumCopies(by((k) => k.category === 'suit'))).toBe(108);
    expect(sumCopies(by((k) => k.category === 'honor' && k.honorType === 'wind'))).toBe(16);
    expect(sumCopies(by((k) => k.category === 'honor' && k.honorType === 'dragon'))).toBe(12);
    expect(sumCopies(by((k) => k.category === 'bonus' && k.bonusType === 'flower'))).toBe(4);
    expect(sumCopies(by((k) => k.category === 'bonus' && k.bonusType === 'season'))).toBe(4);
  });

  it('copies is 4 for suit and honor tiles and 1 for bonus tiles', () => {
    for (const k of TILE_KINDS) expect(k.copies).toBe(k.category === 'bonus' ? 1 : 4);
  });

  it('marks ranks 1 and 9 as terminals and 2–8 as simples', () => {
    for (const k of by((k) => k.category === 'suit')) {
      if (k.category !== 'suit') continue;
      expect(k.isTerminal).toBe(k.rank === 1 || k.rank === 9);
      expect(k.isSimple).toBe(k.rank >= 2 && k.rank <= 8);
    }
    for (const k of by((k) => k.category !== 'suit')) {
      expect(k.isTerminal).toBe(false);
      expect(k.isSimple).toBe(false);
    }
  });

  it('numbers bonus tiles 1–4 in the traditional order', () => {
    const flowers = TILE_KINDS.filter((k) => k.category === 'bonus' && k.bonusType === 'flower');
    const seasons = TILE_KINDS.filter((k) => k.category === 'bonus' && k.bonusType === 'season');
    expect(flowers.map((k) => k.id)).toEqual([
      'flower-plum',
      'flower-orchid',
      'flower-chrysanthemum',
      'flower-bamboo',
    ]);
    expect(seasons.map((k) => k.id)).toEqual([
      'season-spring',
      'season-summer',
      'season-autumn',
      'season-winter',
    ]);
    for (const list of [flowers, seasons]) {
      expect(list.map((k) => (k.category === 'bonus' ? k.seatNumber : 0))).toEqual([1, 2, 3, 4]);
    }
  });

  it('uses the agreed Chinese names (tasks T015)', () => {
    const zh = (id: string) => getKind(id as TileKindId).nameZh;
    const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
    numerals.forEach((n, i) => {
      expect(zh(`char-${i + 1}`)).toBe(`${n}萬`);
      expect(zh(`bam-${i + 1}`)).toBe(`${n}索`);
      expect(zh(`dot-${i + 1}`)).toBe(`${n}筒`);
    });
    expect(['east', 'south', 'west', 'north'].map((w) => zh(`wind-${w}`))).toEqual([
      '東風',
      '南風',
      '西風',
      '北風',
    ]);
    expect(['red', 'green', 'white'].map((d) => zh(`dragon-${d}`))).toEqual([
      '紅中',
      '發財',
      '白板',
    ]);
    expect(['plum', 'orchid', 'chrysanthemum', 'bamboo'].map((f) => zh(`flower-${f}`))).toEqual([
      '梅',
      '蘭',
      '菊',
      '竹',
    ]);
    expect(['spring', 'summer', 'autumn', 'winter'].map((s) => zh(`season-${s}`))).toEqual([
      '春',
      '夏',
      '秋',
      '冬',
    ]);
  });

  it('gives every kind an English name and a purpose description', () => {
    for (const k of TILE_KINDS) {
      expect(k.nameEn.length).toBeGreaterThan(3);
      expect(k.description.length).toBeGreaterThan(30);
    }
    expect(getKind('dot-5' as TileKindId).nameEn).toBe('Five of Dots');
    expect(getKind('dragon-red' as TileKindId).nameEn).toBe('Red Dragon');
  });

  it('every Chinese name is covered by the generated glyph font', () => {
    const glyphs = JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../../ui/theme/glyphs.generated.json'), 'utf8'),
    ) as { characters: string };
    const missing = TILE_KINDS.flatMap((k) => [...k.nameZh]).filter(
      (ch) => !glyphs.characters.includes(ch),
    );
    expect(missing).toEqual([]);
  });

  it('getKind throws on an unknown id', () => {
    expect(() => getKind('dot-10' as TileKindId)).toThrow(/Unknown tile kind/);
  });
});
