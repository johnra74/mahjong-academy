import { useEffect, useRef } from 'react';
import { describeTile } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import type { GameAction } from '@/engine/game/types';
import { Tile } from '@/ui/components/Tile';
import { SEAT_LABEL } from './labels';

type Claim = Extract<GameAction, { type: 'claim' | 'pass' }>;

const name = (t: TileId) => describeTile(t).nameEn;

function label(a: Claim): string {
  if (a.type === 'pass') return 'Pass';
  return { chow: 'Chow', pung: 'Pung', kong: 'Kong', win: 'Win (Mahjong!)' }[a.claim];
}

function why(a: Claim, robbing: boolean): string {
  if (a.type === 'pass') return 'Let the tile go and play on.';
  switch (a.claim) {
    case 'chow':
      return `The player on your left discarded it, and you hold the ${a.tiles.map(name).join(' and ')}.`;
    case 'pung':
      return 'You hold two tiles that match it.';
    case 'kong':
      return 'You hold three tiles that match it.';
    case 'win':
      return robbing
        ? 'It was added to a Kong, and it completes your hand.'
        : 'It completes your hand: four sets and a pair.';
  }
}

/**
 * Shown when the learner may claim a discard (FR-036): every legal claim and Pass, each with why
 * it is allowed. Not a modal; focus moves into it when it opens, and it waits with no time limit.
 */
export function ClaimPrompt({
  tile,
  from,
  options,
  robbing,
  onChoose,
}: {
  tile: TileId;
  from: Seat;
  options: Claim[];
  robbing: boolean;
  onChoose: (a: Claim) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [tile]);
  return (
    <section
      aria-labelledby="claim-title"
      className="space-y-3 rounded-xl border-2 border-gold-500 bg-gold-100 p-3"
    >
      <h2
        id="claim-title"
        ref={heading}
        tabIndex={-1}
        className="flex flex-wrap items-center gap-2 font-semibold"
      >
        {SEAT_LABEL[from]} {robbing ? 'added' : 'discarded'} <Tile tile={tile} size="sm" />
        <span>{robbing ? 'to a Kong' : ''}. You can claim it. Take your time.</span>
      </h2>
      <ul className="space-y-2">
        {options.map((a, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChoose(a)}
              className="rounded-lg border-2 border-jade-600 bg-white px-4 py-2 font-semibold text-jade-800 hover:bg-jade-50"
            >
              {label(a)}
              {a.type === 'claim' && a.claim === 'chow' && (
                <span
                  className="ml-2 inline-flex gap-0.5 align-middle"
                  aria-label={`with ${a.tiles.map(name).join(' and ')}`}
                >
                  {a.tiles.map((t) => (
                    <Tile key={t} tile={t} size="xs" />
                  ))}
                </span>
              )}
            </button>
            <span className="text-sm">{why(a, robbing)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
