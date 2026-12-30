import type { LessonStatus } from '@/learning/content/types';

const STYLE: Record<LessonStatus, { icon: string; label: string; cls: string }> = {
  locked: { icon: '🔒', label: 'Locked', cls: 'bg-ivory-200 text-ink-700' },
  available: {
    icon: '○',
    label: 'Not started',
    cls: 'bg-ivory-100 text-ink-900 border border-ivory-300',
  },
  inProgress: { icon: '◐', label: 'In progress', cls: 'bg-gold-100 text-gold-700' },
  completed: { icon: '✓', label: 'Completed', cls: 'bg-jade-100 text-jade-800' },
};

/** Lesson status shown with an icon and a text label, never color alone. */
export function ProgressBadge({
  status,
  compact = false,
}: {
  status: LessonStatus;
  compact?: boolean;
}) {
  const s = STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${s.cls}`}
    >
      <span aria-hidden="true">{s.icon}</span>
      <span className={compact ? 'sr-only' : ''}>{s.label}</span>
    </span>
  );
}
