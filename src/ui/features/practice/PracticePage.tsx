import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Explanation } from '@/coach/explanation';
import { coachMoments } from '@/coach/moments';
import type { Pace } from '@/domain/settings';
import { getRuleSet } from '@/engine/rules/registry';
import type { RuleSet, RuleSetId } from '@/engine/rules/types';
import { RuleSetChoice, shortName } from '@/ui/components/RuleSetChoice';
import { CoachPanel } from '@/ui/components/CoachPanel';
import { TableView } from '@/ui/components/TableView';
import { tableFromHand } from '@/ui/components/tableFromHand';
import { useProgress, useSettings } from '@/ui/state/contexts';
import { HandOutcomePanel } from './HandOutcomePanel';
import { TABLE_LABELS } from './labels';
import { PlayerControls } from '@/ui/features/table/PlayerControls';
import { HUMAN } from './sessionLogic';
import { usePracticeSession } from './usePracticeSession';

const PACES: { id: Pace; label: string }[] = [
  { id: 'slow', label: 'Slow' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
];

/**
 * /practice: one coached hand against three computer players (US4, FR-032 – FR-036, FR-040),
 * under the rules the learner chooses (FR-HK-016). Each rule set keeps its own hand, so switching
 * rules never loses one: the other rule set's hand resumes, or a new one is dealt (FR-HK-019).
 * As in Play, the choice is locked while the learner is playing a hand: from their first discard
 * or claim until the hand ends or they start a new one (owner decision, 2026-12-30).
 */
export function PracticePage() {
  const { settings, update } = useSettings();
  const choice: RuleSetId = settings.ruleSets?.practice ?? 'chinese-classical';
  const [switched, setSwitched] = useState(false);
  const choose = (id: RuleSetId) => {
    if (id === choice) return;
    setSwitched(true);
    update({ ruleSets: { practice: id, play: settings.ruleSets?.play ?? 'chinese-classical' } });
  };
  return (
    <PracticeTable
      key={choice}
      rules={getRuleSet(choice)}
      resumeAtOnce={switched}
      choice={(locked) => (
        <RuleSetChoice
          value={choice}
          onChange={choose}
          locked={locked}
          lockedNote="Finish this hand or start a new one to change the rules"
        />
      )}
    />
  );
}

function PracticeTable({
  rules,
  resumeAtOnce,
  choice,
}: {
  rules: RuleSet;
  resumeAtOnce: boolean;
  choice: (locked: boolean) => ReactNode;
}) {
  const p = usePracticeSession(rules, { resumeAtOnce });
  const heading = `Practice table · ${shortName(rules)} rules`;
  const { progress, curriculum } = useProgress();
  const [notes, setNotes] = useState<{ at: number; items: Explanation[] }>({ at: -1, items: [] });

  const m5 = curriculum.modules.find((m) => m.id === 'm5');
  const m5Done =
    progress.modulesTestedOut.includes('m5') ||
    (m5?.lessons.every((l) => progress.lessons[l.id]?.status === 'completed') ?? true);

  const s = p.session;
  const hand = s?.hand;
  const moments = useMemo(
    () => (hand && s?.coachingOn ? coachMoments(hand, HUMAN, rules) : []),
    [hand, s?.coachingOn, rules],
  );

  if (p.choosing) {
    return (
      <main className="mx-auto max-w-xl space-y-4 p-4">
        <h1 className="font-display text-2xl font-semibold text-jade-800">{heading}</h1>
        <p>You have a hand in progress. Pick up where you left off, or start a new hand.</p>
        {choice(false)}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={p.resume}
            className="rounded-lg bg-jade-700 px-4 py-2 font-semibold text-ivory-50"
          >
            Resume your hand
          </button>
          <button
            type="button"
            onClick={p.startNew}
            className="rounded-lg border-2 border-jade-600 px-4 py-2 font-semibold text-jade-800"
          >
            Start a new hand
          </button>
        </div>
      </main>
    );
  }
  if (!s || !hand) return null;

  const step = hand.history.length;
  const say = (items: Explanation[]) => setNotes({ at: step, items });
  const shown = notes.at === step ? notes.items : [];
  const ended = hand.phase === 'ended';
  // Locked once the learner has discarded, claimed, declared a Kong or won in this hand. Draws, and
  // passes when nothing else is allowed, are made for them, so they do not count.
  const locked =
    !ended && hand.history.some((a) => a.seat === HUMAN && a.type !== 'draw' && a.type !== 'pass');

  const table = tableFromHand(hand, HUMAN, { labels: TABLE_LABELS });

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-3 sm:p-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-jade-800">{heading}</h1>
          <p className="text-sm text-ink-700">
            One hand against three computer players. Nothing here changes your lesson progress.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {choice(locked)}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={s.coachingOn}
              onChange={(e) => p.setCoaching(e.target.checked)}
            />
            Coaching on
          </label>
          <fieldset className="flex items-center gap-2">
            <legend className="sr-only">Computer speed</legend>
            <span aria-hidden="true">Speed:</span>
            {PACES.map((x) => (
              <label key={x.id} className="flex items-center gap-1">
                <input
                  type="radio"
                  name="pace"
                  checked={p.pace === x.id}
                  onChange={() => p.setPace(x.id)}
                />
                {x.label}
              </label>
            ))}
          </fieldset>
        </div>
      </header>

      {!m5Done && (
        <p className="rounded-md bg-gold-100 px-3 py-2 text-sm">
          You haven’t finished Module 5 (Understanding Gameplay) yet. It explains draws, discards
          and claims.{' '}
          <Link to="/learn" className="font-semibold underline">
            Go to the lessons
          </Link>
          , or play on: the coach will help.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <TableView
            table={table}
            viewHand={<p className="text-xs">Your hand is below the table.</p>}
          />

          {ended ? (
            <HandOutcomePanel hand={hand} rules={rules} onPlayAgain={p.startNew} />
          ) : (
            <PlayerControls
              session={s}
              rules={rules}
              act={p.act}
              reorder={p.reorder}
              sortHand={p.sortHand}
              say={say}
              undo={{ onUndo: p.undo }}
              onRestart={p.startNew}
            />
          )}
        </div>
        <aside className="space-y-3">
          <CoachPanel items={[...shown, ...moments]} />
        </aside>
      </div>
    </main>
  );
}
