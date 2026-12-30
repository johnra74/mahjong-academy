import { getKind, kindOf } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { KindFace } from './faces';

/**
 * The full tile picture: a 3:4 ivory tile body with the face, or a jade back when face down.
 * Purely decorative (aria-hidden); the Tile component supplies the accessible name.
 */
export function TileFace({
  tile,
  faceDown = false,
}: {
  tile?: TileId | TileKindId;
  faceDown?: boolean;
}) {
  return (
    <svg viewBox="0 0 60 80" width="100%" height="100%" aria-hidden="true" focusable="false">
      {faceDown || !tile ? (
        <>
          <rect x="1" y="1" width="58" height="78" rx="7" fill="#1a4a3a" />
          <rect
            x="5"
            y="5"
            width="50"
            height="70"
            rx="5"
            fill="none"
            stroke="#3d8f72"
            strokeWidth="1.5"
          />
          <path
            d="M30 22 L 40 40 L 30 58 L 20 40 Z"
            fill="none"
            stroke="#b8902f"
            strokeWidth="1.2"
          />
        </>
      ) : (
        <>
          <rect
            x="1"
            y="1"
            width="58"
            height="78"
            rx="7"
            fill="#fdfbf6"
            stroke="#cdbf9f"
            strokeWidth="1.5"
          />
          <rect x="1" y="72" width="58" height="7" rx="3" fill="#e8dfc9" />
          <KindFace kind={getKind(kindOf(tile))} />
        </>
      )}
    </svg>
  );
}
