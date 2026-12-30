/**
 * A minimal Markdown-to-React renderer for the Rules Reference: headings (with {#ID} anchors),
 * paragraphs, lists, tables, block quotes, rules, and inline bold, italic, code and links.
 * No Markdown dependency (plan: minimise dependencies).
 */
import type { ReactNode } from 'react';

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

export interface RenderOptions {
  /** Turn rule ids such as CC-LIMIT and HK-LIMIT into links to their section (comparison page). */
  citeRules?: boolean;
}

/** The page and anchor of a rule id: Chinese Classical or Hong Kong (FR-HK-007). */
export function ruleAnchor(id: string): string {
  return id.startsWith('HK-') ? `/rules/hong-kong#${id}` : `/rules/chinese-classical#${id}`;
}

const RULE_ID = /\b((?:CC|HK)-[A-Z0-9]+(?:-[A-Z0-9]+)*)\b/;

function citeRules(text: string, key: number): ReactNode[] {
  return text.split(new RegExp(RULE_ID.source, 'g')).map((part, j) =>
    j % 2 === 1 ? (
      <a key={`${key}-${j}`} href={ruleAnchor(part)} className="text-jade-700 underline">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

export function renderInline(text: string, opts: RenderOptions = {}): ReactNode[] {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**'))
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('`') && part.endsWith('`'))
        return (
          <code key={i} className="rounded bg-ivory-200 px-1 text-[0.9em]">
            {part.slice(1, -1)}
          </code>
        );
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (link)
        return (
          <a key={i} href={link[2]} className="text-jade-700 underline">
            {link[1]}
          </a>
        );
      if (part.length > 2 && part.startsWith('*') && part.endsWith('*'))
        return <em key={i}>{part.slice(1, -1)}</em>;
      return opts.citeRules && RULE_ID.test(part) ? citeRules(part, i) : part;
    });
}

const HEADING = /^(#{1,4})\s+(.*?)(?:\s+\{#([A-Z0-9-]+)\})?\s*$/;
const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

const H_CLASS = [
  'font-display text-3xl text-jade-800',
  'mt-8 font-display text-2xl text-jade-800 scroll-mt-20',
  'mt-6 font-display text-xl text-jade-800 scroll-mt-20',
  'mt-4 font-semibold text-ink-900 scroll-mt-20',
];

/** The id of a heading: its {#ANCHOR}, or for a section heading without one, a slug of its text. */
export function headingId(level: number, text: string, anchor?: string): string | undefined {
  if (anchor) return anchor;
  if (level !== 2) return undefined;
  return `section-${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

/** The section (##) headings of a document, for a table of contents. */
export function sectionsOf(markdown: string): { id: string; title: string }[] {
  return [...markdown.matchAll(/^## (.+?)(?: \{#([A-Z0-9-]+)\})?$/gm)].map((m) => ({
    title: (m[1] ?? '').replace(/\*\*/g, ''),
    id: headingId(2, m[1] ?? '', m[2]) ?? '',
  }));
}

export function renderRules(markdown: string, opts: RenderOptions = {}): ReactNode[] {
  const lines = markdown.replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  const key = () => out.length;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      const level = (h[1] ?? '#').length;
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
      out.push(
        <Tag
          key={key()}
          {...(headingId(level, h[2] ?? '', h[3])
            ? { id: headingId(level, h[2] ?? '', h[3]) }
            : {})}
          className={H_CLASS[level - 1]}
        >
          {renderInline(h[2] ?? '', opts)}
          {h[3] && (
            <a
              href={`#${h[3]}`}
              className="ml-2 align-middle font-sans text-xs font-normal text-ink-700 no-underline print:hidden"
            >
              {h[3]}
            </a>
          )}
        </Tag>,
      );
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      out.push(<hr key={key()} className="my-6 border-ivory-300" />);
      i++;
      continue;
    }
    if (line.trimStart().startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? '').trimStart().startsWith('|')) {
        const cells = (lines[i] ?? '')
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        // A wide table scrolls sideways on a phone: the scrolling box is focusable and named, so it
        // can be scrolled with the keyboard (axe: scrollable-region-focusable).
        <div
          key={key()}
          className="my-4 overflow-x-auto focus:outline-2 focus:outline-jade-600"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable
          tabIndex={0}
          role="region"
          aria-label={`Table: ${(head ?? []).join(', ').replace(/\*\*/g, '')}`}
        >
          <table className="w-full border-collapse text-sm">
            {head && (
              <thead>
                <tr>
                  {head.map((c, j) => (
                    <th
                      key={j}
                      scope="col"
                      className="border-b-2 border-jade-600 px-2 py-1 text-left"
                    >
                      {renderInline(c, opts)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="even:bg-ivory-100">
                  {r.map((c, j) => (
                    <td key={j} className="border-b border-ivory-300 px-2 py-1 align-top">
                      {renderInline(c, opts)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && (lines[i] ?? '').startsWith('>')) {
        quote.push((lines[i] ?? '').replace(/^>\s?/, ''));
        i++;
      }
      out.push(
        <blockquote key={key()} className="my-4 border-l-4 border-gold-500 bg-gold-100 px-4 py-2">
          {renderInline(quote.join(' '), opts)}
        </blockquote>,
      );
      continue;
    }
    if (LIST_ITEM.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i] ?? '';
        const m = LIST_ITEM.exec(l);
        if (m) items.push(m[3] ?? '');
        else if (l.trim() && /^\s+/.test(l) && items.length)
          items[items.length - 1] += ` ${l.trim()}`;
        else break;
        i++;
      }
      const cls = `my-3 space-y-1 pl-6 ${ordered ? 'list-decimal' : 'list-disc'}`;
      const children = items.map((it, j) => <li key={j}>{renderInline(it, opts)}</li>);
      out.push(
        ordered ? (
          <ol key={key()} className={cls}>
            {children}
          </ol>
        ) : (
          <ul key={key()} className={cls}>
            {children}
          </ul>
        ),
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length) {
      const l = lines[i] ?? '';
      if (
        !l.trim() ||
        HEADING.test(l) ||
        LIST_ITEM.test(l) ||
        l.trimStart().startsWith('|') ||
        l.startsWith('>')
      )
        break;
      para.push(l.trim());
      i++;
    }
    out.push(
      <p key={key()} className="my-3 leading-relaxed">
        {renderInline(para.join(' '), opts)}
      </p>,
    );
  }
  return out;
}
