import { Link, Navigate, useLocation } from 'react-router';

const DOCS = [
  {
    to: '/rules/chinese-classical',
    title: 'Chinese Classical Rules Reference',
    detail: 'The rules the course teaches: points and doubles, every lesson in Modules 1–8.',
  },
  {
    to: '/rules/hong-kong',
    title: 'Hong Kong Rules Reference',
    detail:
      'Hong Kong Old Style: faan, a minimum of 3 to win, a limit of 10, and half-shooter payment.',
  },
  {
    to: '/rules/compare',
    title: 'What differs',
    detail: 'Every difference between the two, side by side, with links to both references.',
  },
];

/**
 * /rules: the choice of rules documents (T072). An old link to a section, /rules#CC-…, still lands
 * on that section: it is sent to /rules/chinese-classical with the hash kept (and #HK-… to the
 * Hong Kong reference).
 */
export function RulesChooserPage() {
  const { hash } = useLocation();
  if (hash.length > 1) {
    const page = hash.startsWith('#HK-') ? '/rules/hong-kong' : '/rules/chinese-classical';
    return <Navigate to={`${page}${hash}`} replace />;
  }
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
      <h1 className="font-display text-3xl text-jade-800">Rules</h1>
      <p>
        Mahjong Academy teaches two rule sets. Each has its own Rules Reference; the comparison
        shows what differs.
      </p>
      <ul className="grid gap-3">
        {DOCS.map((d) => (
          <li key={d.to} className="rounded-xl bg-white p-4 shadow-sm">
            <Link to={d.to} className="font-display text-xl text-jade-800 underline">
              {d.title}
            </Link>
            <p className="mt-1 text-sm">{d.detail}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
