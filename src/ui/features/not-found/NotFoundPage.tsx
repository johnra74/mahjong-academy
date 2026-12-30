import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-3xl text-jade-800">Page not found</h1>
      <p className="mt-3 text-ink-700">We couldn&rsquo;t find that page. It may have moved.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-md bg-jade-700 px-4 py-2 font-semibold text-white"
      >
        Go to the home page
      </Link>
    </section>
  );
}
