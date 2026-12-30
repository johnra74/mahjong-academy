import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain .mjs build script without type declarations
import { collectHanCharacters } from '../../../scripts/subset-font.mjs';

const ROOT = resolve(import.meta.dirname, '../../..');

describe('subset font glyph coverage (research R11)', () => {
  it('every Han character used in tiles and lessons is in the generated font', () => {
    const generated = JSON.parse(
      readFileSync(resolve(ROOT, 'src/ui/theme/glyphs.generated.json'), 'utf8'),
    ) as { characters: string };
    const used = (collectHanCharacters(ROOT) as string[]).join('');
    const missing = [...used].filter((ch) => !generated.characters.includes(ch));
    expect(missing, 'characters missing from the font: run `npm run fonts`').toEqual([]);
  });
});
