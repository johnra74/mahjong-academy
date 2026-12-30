import { useState } from 'react';
import { Link, useLocation } from 'react-router';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', match: (p: string) => p === '/' },
  {
    to: '/learn',
    label: 'Learn Mahjong',
    match: (p: string) => /^\/(learn|tiles|glossary|rules)/.test(p),
  },
  { to: '/practice', label: 'Practice', match: (p: string) => p.startsWith('/practice') },
  { to: '/play', label: 'Play a Game', match: (p: string) => p.startsWith('/play') },
  { to: '/progress', label: 'Progress', match: (p: string) => p.startsWith('/progress') },
] as const;

/** Primary navigation, identical on every route (FR-048, U-5). Collapses to a menu below 640 px. */
export function NavBar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const links = NAV_ITEMS.map((item) => {
    const current = item.match(pathname);
    return (
      <li key={item.to}>
        <Link
          to={item.to}
          aria-current={current ? 'page' : undefined}
          onClick={() => setOpen(false)}
          className={`block rounded-md px-3 py-2 font-semibold ${
            current ? 'bg-jade-700 text-white' : 'text-jade-800 hover:bg-jade-50'
          }`}
        >
          {item.label}
        </Link>
      </li>
    );
  });
  return (
    <header className="border-b border-ivory-300 bg-ivory-50/95 print:hidden">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2"
      >
        <Link to="/" className="mr-auto flex items-center gap-2 font-display text-xl text-jade-800">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-md bg-jade-700 font-glyph text-lg text-ivory-50"
          >
            中
          </span>
          Mahjong Academy
        </Link>
        <button
          type="button"
          className="rounded-md border border-jade-700 px-3 py-1.5 font-semibold text-jade-800 sm:hidden"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen((o) => !o)}
        >
          Menu
        </button>
        <ul
          id="main-menu"
          className={`w-full flex-col gap-1 sm:flex sm:w-auto sm:flex-row ${open ? 'flex' : 'hidden'}`}
        >
          {links}
        </ul>
      </nav>
    </header>
  );
}
