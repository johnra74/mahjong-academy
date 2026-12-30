import { Link, Outlet, ScrollRestoration } from 'react-router';
import { NavBar } from '@/ui/components/NavBar';
import { StorageNotice } from '@/ui/components/StorageNotice';
import { UpdatePrompt } from './UpdatePrompt';

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-jade-700 px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <NavBar />
      <UpdatePrompt />
      <StorageNotice />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <footer className="print:hidden border-t border-ivory-300 px-4 py-4 text-center text-sm text-ink-700">
        <nav aria-label="Footer" className="flex justify-center gap-4">
          <Link to="/rules" className="underline">
            Rules Reference
          </Link>
          <Link to="/glossary" className="underline">
            Glossary
          </Link>
          <Link to="/tiles" className="underline">
            Tile gallery
          </Link>
        </nav>
        <p className="mt-2">
          Mahjong Academy teaches Chinese Classical Mahjong. Your progress stays on this device.
        </p>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
