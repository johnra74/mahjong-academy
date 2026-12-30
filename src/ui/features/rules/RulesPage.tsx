import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router';
import { renderRules, sectionsOf } from './renderRules';
import type { RenderOptions } from './renderRules';

const ASIDE_HEADING = '## About this variant';

/** Splits the document into the part before the variant section, that section, and the rest. */
export function splitVariantAside(md: string): [string, string, string] {
  const start = md.indexOf(ASIDE_HEADING);
  if (start < 0) return [md, '', ''];
  const end = md.indexOf('\n## ', start + ASIDE_HEADING.length);
  return [
    md.slice(0, start),
    md.slice(start, end < 0 ? undefined : end),
    end < 0 ? '' : md.slice(end),
  ];
}

/**
 * A learner-facing rules document (FR-006, FR-HK-007): a Rules Reference with #RULE-ID anchors,
 * or the comparison page. A table of contents, the "About this variant" section set apart as a
 * labelled aside, and print styles. Each route passes its own document, loaded with its route.
 */
export function RulesPage({ markdown, ...opts }: { markdown: string } & RenderOptions) {
  const [before, aside, after] = useMemo(() => splitVariantAside(markdown), [markdown]);
  const cite = opts.citeRules ?? false;
  const content = useMemo(
    () => ({
      before: renderRules(before, { citeRules: cite }),
      aside: renderRules(aside, { citeRules: cite }),
      after: renderRules(after, { citeRules: cite }),
    }),
    [before, aside, after, cite],
  );
  const sections = useMemo(() => sectionsOf(markdown), [markdown]);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 text-ink-900 print:max-w-none print:p-0 print:text-black">
      {content.before}
      <nav
        aria-label="Contents"
        className="my-6 rounded-lg border border-ivory-300 bg-ivory-50 p-4 print:hidden"
      >
        <h2 className="font-semibold">Contents</h2>
        <ol className="mt-2 grid list-decimal gap-x-6 gap-y-1 pl-5 text-sm sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-jade-800 underline">
                {s.title}
              </a>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => window.print()}
          className="mt-3 rounded-md border border-jade-600 px-3 py-1.5 text-sm font-semibold text-jade-800"
        >
          Print the rules
        </button>
      </nav>
      {aside && (
        <aside
          aria-label="Aside: other Mahjong variants"
          className="my-6 rounded-lg border-l-4 border-gold-500 bg-gold-100/60 px-4 pb-4 print:break-inside-avoid print:border print:bg-transparent"
        >
          <p className="pt-3 text-xs font-semibold tracking-wide text-gold-700 uppercase">
            Aside: this variant and the others
          </p>
          {content.aside}
        </aside>
      )}
      {content.after}
    </article>
  );
}
