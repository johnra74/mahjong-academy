import type { TileId, TileKindId } from '@/domain/tiles';
import { Tile } from './Tile';
import type { TileSize } from './Tile';

const NAME = { pair: 'Pair', chow: 'Chow', pung: 'Pung', kong: 'Kong' } as const;

/**
 * One set. Exposed sets sit on a light tray with the claimed tile turned sideways (the traditional
 * way to show who it came from); a concealed Kong shows its two end tiles face down.
 */
export function MeldView({
  tiles,
  type,
  concealed = false,
  claimedIndex,
  size = 'sm',
  showLabel = true,
  wrap = false,
}: {
  tiles: readonly (TileId | TileKindId)[];
  type?: keyof typeof NAME;
  concealed?: boolean;
  claimedIndex?: number;
  size?: TileSize;
  showLabel?: boolean;
  /** Let the tiles wrap onto a second row in a narrow space (the side seats of a phone table). */
  wrap?: boolean;
}) {
  const label = type
    ? `${concealed ? 'Concealed' : 'Exposed'} ${NAME[type]}`
    : concealed
      ? 'Concealed set'
      : 'Exposed set';
  return (
    <figure className={`inline-flex flex-col items-center gap-1 ${wrap ? 'max-w-full' : ''}`}>
      <ul
        aria-label={label}
        className={`flex items-end gap-0.5 rounded-md p-1 ${wrap ? 'max-w-full flex-wrap justify-center' : ''} ${concealed ? 'bg-ivory-200' : 'bg-jade-100 ring-1 ring-jade-500'}`}
      >
        {tiles.map((t, i) => {
          const hidden = concealed && type === 'kong' && (i === 0 || i === tiles.length - 1);
          const sideways = !concealed && i === claimedIndex;
          return (
            <li key={i} className={sideways ? 'mx-2 rotate-90' : ''}>
              <Tile
                tile={t}
                size={size}
                faceDown={hidden}
                {...(hidden ? { label: 'Face-down tile of the concealed Kong' } : {})}
              />
            </li>
          );
        })}
      </ul>
      {showLabel && <figcaption className="text-xs font-semibold text-ink-700">{label}</figcaption>}
    </figure>
  );
}
