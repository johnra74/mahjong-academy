import { describe, expect, it } from 'vitest';
import { belongsTo, categoryLabel, groupsOf } from './groups';
import { kindId } from './kinds';

describe('tile groups', () => {
  it('lists every group a tile belongs to', () => {
    expect(groupsOf(kindId('bam-3'))).toEqual(['suit', 'bamboo', 'numbered']);
    expect(groupsOf(kindId('wind-west'))).toEqual(['honor', 'wind']);
    expect(groupsOf(kindId('dragon-green'))).toEqual(['honor', 'dragon']);
    expect(groupsOf(kindId('season-autumn'))).toEqual(['bonus', 'season']);
    expect(groupsOf(kindId('flower-orchid'))).toEqual(['bonus', 'flower']);
  });

  it('answers membership questions', () => {
    expect(belongsTo(kindId('char-9'), 'characters')).toBe(true);
    expect(belongsTo(kindId('char-9'), 'honor')).toBe(false);
    expect(belongsTo(kindId('flower-plum'), 'numbered')).toBe(false);
  });

  it('labels categories', () => {
    expect(categoryLabel(kindId('dot-2'))).toBe('Suit tile (Dots)');
    expect(categoryLabel(kindId('dragon-red'))).toBe('Honor tile (Dragon)');
    expect(categoryLabel(kindId('wind-east'))).toBe('Honor tile (Wind)');
    expect(categoryLabel(kindId('season-spring'))).toBe('Bonus tile (Season)');
    expect(categoryLabel(kindId('flower-bamboo'))).toBe('Bonus tile (Flower)');
  });
});
