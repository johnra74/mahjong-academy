import { useEffect, useRef } from 'react';

/**
 * Confirms a full progress reset (FR-046). A native modal <dialog>: the browser makes the rest of
 * the page inert, and Tab wraps between its buttons, so focus stays inside. Escape cancels, and
 * focus returns to the opener.
 */
export function ResetProgressDialog({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      // The safe choice has focus first.
      cancelButton.current?.focus();
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      opener.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Keep Tab inside the dialog rather than letting it reach the browser's own controls.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const buttons = [...dialog.querySelectorAll('button')];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    dialog.addEventListener('keydown', onKey);
    return () => dialog.removeEventListener('keydown', onKey);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="reset-title"
      aria-describedby="reset-detail"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-ivory-50 p-6 text-ink-900 shadow-xl backdrop:bg-ink-900/50"
    >
      <h2 id="reset-title" className="font-display text-2xl text-cinnabar-700">
        Reset all progress?
      </h2>
      <p id="reset-detail" className="mt-3">
        This clears every lesson status, score and mistake on this device, and you start again from
        the first lesson. Your settings and any game in progress are kept. This cannot be undone.
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          ref={cancelButton}
          type="button"
          onClick={onCancel}
          className="rounded-md border border-jade-700 px-4 py-2 font-semibold text-jade-800 hover:bg-jade-50"
        >
          Keep my progress
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-md bg-cinnabar-700 px-4 py-2 font-semibold text-white hover:bg-cinnabar-600"
        >
          Yes, reset everything
        </button>
      </div>
    </dialog>
  );
}
