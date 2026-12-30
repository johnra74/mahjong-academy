import { describe, expect, it } from 'vitest';
import { markupToPlain, parseMarkup, wordCount } from './markup';

describe('lesson markup', () => {
  it('parses terms, labelled terms and tiles', () => {
    expect(
      parseMarkup('A {term:pung} is three {tile:dot-5} tiles, or {term:chow|a Chow}.'),
    ).toEqual([
      { type: 'text', text: 'A ' },
      { type: 'term', id: 'pung' },
      { type: 'text', text: ' is three ' },
      { type: 'tile', kind: 'dot-5' },
      { type: 'text', text: ' tiles, or ' },
      { type: 'term', id: 'chow', label: 'a Chow' },
      { type: 'text', text: '.' },
    ]);
  });

  it('handles text with no markup', () => {
    expect(parseMarkup('plain')).toEqual([{ type: 'text', text: 'plain' }]);
    expect(parseMarkup('')).toEqual([]);
  });

  it('converts to plain text and counts words', () => {
    expect(markupToPlain('Three {tile:dot-5} make a {term:pung}.', () => 'Five of Dots')).toBe(
      'Three Five of Dots make a pung.',
    );
    expect(wordCount('Three {tile:dot-5} make a {term:seat-wind}.')).toBe(6);
  });
});

describe('markupToPlain defaults', () => {
  it('uses the kind id for tiles and the id for unlabelled terms', () => {
    expect(markupToPlain('{tile:dot-5} {term:seat-wind} {term:pung|Pungs}')).toBe(
      'dot-5 seat wind Pungs',
    );
  });
});
