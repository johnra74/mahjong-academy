import { Link } from 'react-router';
import { findLesson } from '@/learning/content/curriculum';
import { coreLessons, nextStep } from '@/learning/engine/progression';
import { Tile } from '@/ui/components/Tile';
import { kindId } from '@/domain/tiles';
import { useProgress } from '@/ui/state/contexts';

const HERO_TILES = ['char-1', 'bam-1', 'dot-1', 'wind-east', 'dragon-red', 'flower-plum'].map(
  kindId,
);

/** / — what Mahjong Academy is, who it is for, and one clear next action (FR-049, SC-001). */
export function DashboardPage() {
  const { progress, curriculum } = useProgress();
  // The Chinese Classical course; the Hong Kong module is shown on /learn (FR-HK-013).
  const lessons = coreLessons(curriculum);
  const completed = lessons.filter((l) => progress.lessons[l.id]?.status === 'completed').length;
  const started = Object.keys(progress.lessons).length > 0;
  const next = nextStep(progress, curriculum);
  const nextLesson = typeof next === 'object' ? findLesson(next.lessonId, curriculum) : undefined;

  const primary = nextLesson ? (
    <Link
      to={`/learn/${nextLesson.moduleId}/${nextLesson.id}`}
      className="inline-block rounded-lg bg-jade-700 px-6 py-3 text-lg font-semibold text-white shadow hover:bg-jade-800"
    >
      {started ? `Continue: ${nextLesson.title}` : 'Start learning'}
    </Link>
  ) : (
    <p className="rounded-lg bg-jade-50 px-4 py-3 text-lg">
      {next === 'curriculumComplete'
        ? 'You have finished every lesson. Well done!'
        : 'You have finished every lesson available so far. More modules are coming soon.'}
    </p>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <section className="grid items-center gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <h1 className="font-display text-4xl leading-tight text-jade-800 sm:text-5xl">
            Learn to play Mahjong, one tile at a time
          </h1>
          <p className="mt-4 text-lg text-ink-900">
            Mahjong Academy is a patient teacher for complete beginners. You don&rsquo;t need to
            know anything about Mahjong: short lessons, hands-on exercises with real tiles and a
            coached practice table take you all the way to playing a full game of Chinese Classical
            Mahjong.
          </p>
          <p className="mt-2 text-ink-700">
            Free, no account needed. Your progress is saved on this device.
          </p>
          <div className="mt-6">{primary}</div>
        </div>
        <div
          aria-hidden="true"
          className="flex flex-wrap justify-center gap-2 rounded-2xl bg-jade-800 p-6"
        >
          {HERO_TILES.map((t) => (
            <Tile key={t} tile={t} size="lg" />
          ))}
        </div>
      </section>

      {started && (
        <section
          aria-labelledby="your-progress"
          className="mt-10 rounded-xl bg-white p-5 shadow-sm"
        >
          <h2 id="your-progress" className="font-display text-xl text-jade-800">
            Your progress
          </h2>
          <p className="mt-1">
            {completed} of {lessons.length} lessons completed
          </p>
          <div
            role="progressbar"
            aria-label="Lessons completed"
            aria-valuemin={0}
            aria-valuemax={lessons.length}
            aria-valuenow={completed}
            className="mt-2 h-3 overflow-hidden rounded-full bg-ivory-200"
          >
            <div
              className="h-full bg-jade-600"
              style={{ width: `${lessons.length ? (completed / lessons.length) * 100 : 0}%` }}
            />
          </div>
        </section>
      )}

      <section aria-label="What you can do" className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            to: '/learn',
            title: 'Learn',
            text: 'Eight modules, from the tiles to scoring a winning hand.',
          },
          {
            to: '/practice',
            title: 'Practice',
            text: 'Play a hand at a table with a coach explaining every move.',
          },
          {
            to: '/play',
            title: 'Play a Game',
            text: 'Play a full game against three computer players.',
          },
        ].map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="rounded-xl border border-ivory-300 bg-white p-5 shadow-sm hover:border-jade-500"
          >
            <h2 className="font-display text-xl text-jade-800">{c.title}</h2>
            <p className="mt-1 text-ink-900">{c.text}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
