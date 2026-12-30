import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { textExplanation } from '../explanation';
import { TEMPLATES, placeholdersOf, renderExplanation } from './en';

describe('explanation templates (contract G-10)', () => {
  it('every template uses only the params documented next to it', () => {
    for (const [id, t] of Object.entries(TEMPLATES)) {
      const extra = placeholdersOf(t.text).filter((p) => !t.params.includes(p));
      expect(extra, id).toEqual([]);
    }
  });

  it('renders tiles and params', () => {
    expect(
      renderExplanation({
        templateId: 'tiles.sort.wrong',
        tiles: [kindId('bam-3')],
        params: { chosen: 'Dots', actual: 'Bamboo', why: 'Count the sticks.' },
      }),
    ).toBe(
      'Three of Bamboo doesn’t go with the Dots. It belongs with the Bamboo. Count the sticks.',
    );
  });

  it('joins several tile names', () => {
    expect(
      renderExplanation({
        templateId: 'tiles.match.wrong',
        tiles: [kindId('dot-1'), kindId('dot-2'), kindId('dot-3')],
      }),
    ).toMatch(/^These two are different: One of Dots, Two of Dots and Three of Dots\./);
  });

  it('wraps authored text', () => {
    expect(renderExplanation(textExplanation('Well done!'))).toBe('Well done!');
  });

  it('throws on an unknown template', () => {
    expect(() => renderExplanation({ templateId: 'nope' })).toThrow(/Unknown explanation template/);
  });
});

describe('edge cases', () => {
  it('renders a template with no tiles and missing params as empty', () => {
    expect(renderExplanation({ templateId: 'tiles.sort.correct' })).toBe('belongs with the .');
  });

  it('keeps the rule id on authored text', () => {
    expect(textExplanation('x', 'CC-MELD-PUNG' as never)).toEqual({
      templateId: 'content.text',
      params: { text: 'x' },
      ruleId: 'CC-MELD-PUNG',
    });
  });
});
