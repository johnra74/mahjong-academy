import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { findLesson } from '@/learning/content/curriculum';
import { GLOSSARY } from '@/learning/content/glossary';

/** /glossary — every term, alphabetical, with anchors and a search filter (FR-014). */
export function GlossaryPage() {
  const [query, setQuery] = useState('');
  const { hash } = useLocation();
  const terms = useMemo(
    () =>
      [...GLOSSARY]
        .sort((a, b) => a.term.localeCompare(b.term))
        .filter((t) =>
          `${t.term} ${t.definition} ${t.zh ?? ''}`.toLowerCase().includes(query.toLowerCase()),
        ),
    [query],
  );
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">Glossary</h1>
      <p className="mt-2 text-ink-700">Every Mahjong word used in the lessons, in plain English.</p>
      <label className="mt-4 block">
        <span className="font-semibold">Search terms</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 block w-full rounded-md border border-ivory-300 bg-white px-3 py-2"
        />
      </label>
      {terms.length === 0 && (
        <p className="mt-6">
          {GLOSSARY.length === 0 ? 'No terms yet.' : 'No terms match your search.'}
        </p>
      )}
      <dl className="mt-6 space-y-4">
        {terms.map((t) => {
          const lesson = findLesson(t.introducedIn);
          return (
            <div
              key={t.id}
              id={t.id}
              className={`scroll-mt-20 rounded-lg bg-white p-4 shadow-sm ${hash === `#${t.id}` ? 'ring-2 ring-gold-500' : ''}`}
            >
              <dt className="font-display text-xl text-jade-800">
                {t.term}
                {t.zh && (
                  <span className="ml-2 font-glyph text-ink-700" lang="zh-Hant">
                    {t.zh}
                  </span>
                )}
                {t.variant && (
                  <span className="ml-2 rounded bg-gold-100 px-2 py-0.5 align-middle font-sans text-xs font-semibold text-gold-700">
                    {t.variant === 'hong-kong' ? 'Hong Kong rules' : 'Chinese Classical rules'}
                  </span>
                )}
              </dt>
              <dd className="mt-1">{t.definition}</dd>
              {lesson && (
                <dd className="mt-1 text-sm">
                  First taught in{' '}
                  <Link
                    to={`/learn/${lesson.moduleId}/${lesson.id}`}
                    className="text-jade-700 underline"
                  >
                    {lesson.title}
                  </Link>
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}
