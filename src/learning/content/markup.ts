/** Inline markup for lesson text: {term:id} glossary links and {tile:kindId} tile chips. */

export type MarkupSegment =
  | { type: 'text'; text: string }
  | { type: 'term'; id: string; label?: string }
  | { type: 'tile'; kind: string };

const TOKEN = /\{(term|tile):([a-z0-9-]+)(?:\|([^}]+))?\}/g;

/**
 * Parses text into segments. `{term:pung}` links the glossary term "pung"; `{term:pung|Pungs}`
 * links it with custom text; `{tile:dot-5}` shows a small Five of Dots tile.
 */
export function parseMarkup(text: string): MarkupSegment[] {
  const out: MarkupSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const index = m.index;
    if (index > last) out.push({ type: 'text', text: text.slice(last, index) });
    const [, kind, id, label] = m as unknown as [
      string,
      'term' | 'tile',
      string,
      string | undefined,
    ];
    if (kind === 'term') out.push(label ? { type: 'term', id, label } : { type: 'term', id });
    else out.push({ type: 'tile', kind: id });
    last = index + m[0].length;
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) });
  return out;
}

/** Plain text with markup replaced by readable words, for word counts and screen readers. */
export function markupToPlain(text: string, tileName: (kind: string) => string = (k) => k): string {
  return parseMarkup(text)
    .map((s) =>
      s.type === 'text'
        ? s.text
        : s.type === 'term'
          ? (s.label ?? s.id.replace(/-/g, ' '))
          : tileName(s.kind),
    )
    .join('');
}

export function wordCount(text: string): number {
  return markupToPlain(text, () => 'tile')
    .split(/\s+/)
    .filter(Boolean).length;
}
