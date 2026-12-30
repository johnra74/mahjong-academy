import { useNotices } from '@/ui/state/contexts';
import type { StorageNoticeKind } from '@/ui/state/contexts';

const TEXT: Record<StorageNoticeKind, string> = {
  notPersistent:
    'Your browser is not letting this site save data, so your progress will be lost when you close this tab.',
  recoveredPartial:
    'Some of your saved progress could not be read. We kept everything we could; a few lessons may show as not started.',
  reset: 'Your saved progress could not be read, so it has been reset. Sorry about that!',
  saveFailed: 'Your browser storage is full, so your latest progress could not be saved.',
};

/** Dismissible banner for storage problems (contracts/persistence.md, edge cases). */
export function StorageNotice() {
  const { notices, dismiss } = useNotices();
  if (notices.length === 0) return null;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3">
      {notices.map((kind) => (
        <div
          key={kind}
          role="status"
          className="mb-2 flex items-start gap-3 rounded-lg border border-gold-500 bg-gold-100 px-4 py-3 text-ink-900"
        >
          <span aria-hidden="true" className="font-bold text-gold-700">
            !
          </span>
          <p className="flex-1 text-sm">{TEXT[kind]}</p>
          <button
            type="button"
            onClick={() => dismiss(kind)}
            className="rounded px-2 text-sm font-semibold text-ink-700 underline"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
