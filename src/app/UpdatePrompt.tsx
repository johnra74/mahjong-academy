import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Registers the service worker that makes the app work offline (constitution VII) and, when a new
 * version has been downloaded, offers to reload into it. The learner decides when: a reload in the
 * middle of a lesson step would be unwelcome.
 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  // An update needs an older version already running this page. On a first visit the worker that
  // the previous page started installing can look like an "external" update, which is not one.
  const [hadVersion] = useState(
    () => typeof navigator !== 'undefined' && navigator.serviceWorker?.controller != null,
  );
  if (!needRefresh || !hadVersion) return null;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3">
      <div
        role="status"
        className="flex flex-wrap items-center gap-3 rounded-lg border border-jade-600 bg-jade-50 px-4 py-3 text-ink-900"
      >
        <p className="flex-1 text-sm">A new version of Mahjong Academy is available.</p>
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="rounded-md bg-jade-700 px-3 py-1.5 text-sm font-semibold text-ivory-50"
        >
          Reload
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          className="rounded px-2 text-sm font-semibold text-ink-700 underline"
        >
          Later
        </button>
      </div>
    </div>
  );
}
