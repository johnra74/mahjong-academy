/**
 * Original SVG tile faces (research R11). Each face draws inside a 60 × 80 viewBox; TileFace adds
 * the tile body. Glyphs use the self-hosted "Tile Glyphs" subset font, so tiles look the same on
 * every device and offline.
 */
import type { CSSProperties, ReactElement } from 'react';
import type { BonusKind, HonorKind, SuitKind, TileKind } from '@/domain/tiles';
import { BAMBOO_LAYOUTS, DOT_LAYOUTS, PIP_FILL } from './pips';

const GLYPH: CSSProperties = { fontFamily: 'var(--font-glyph)', fontWeight: 600 };
const INK = '#1f1b16';
const RED = '#a8382e';
const GREEN = '#23634d';
const BLUE = '#2c5d8f';

/** Small Arabic index in the corner, to help beginners read Chinese numerals (learner aid). */
function CornerIndex({ label, color = INK }: { label: string; color?: string }) {
  return (
    <text
      x="7"
      y="13"
      fontSize="10"
      fontWeight="700"
      fill={color}
      fontFamily="ui-sans-serif, system-ui, sans-serif"
    >
      {label}
    </text>
  );
}

export function DotsFace({ rank }: { rank: number }) {
  const pips = DOT_LAYOUTS[rank] ?? [];
  return (
    <g>
      {pips.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={p.r}
            fill="none"
            stroke={PIP_FILL[p.color]}
            strokeWidth={p.r > 12 ? 3 : 2}
          />
          <circle cx={p.x} cy={p.y} r={p.r * 0.55} fill={PIP_FILL[p.color]} />
          <circle cx={p.x} cy={p.y} r={p.r * 0.2} fill="#fbf8f1" />
          {rank === 1 && (
            <circle cx={p.x} cy={p.y} r={p.r * 0.8} fill="none" stroke={RED} strokeWidth={1.5} />
          )}
        </g>
      ))}
      <CornerIndex label={String(rank)} />
    </g>
  );
}

function Bird() {
  // A stylised sparrow, the traditional picture on the 1 of Bamboo.
  return (
    <g>
      <path
        d="M14 52 C 18 40, 30 34, 40 36 C 46 37, 49 32, 47 26 C 52 28, 54 34, 51 40 C 48 50, 36 58, 24 58 Z"
        fill={GREEN}
      />
      <path d="M24 58 L 12 66 L 20 56 Z" fill={GREEN} />
      <path d="M22 50 C 28 46, 36 46, 42 44" stroke="#fbf8f1" strokeWidth="1.6" fill="none" />
      <circle cx="46" cy="31" r="1.8" fill="#fbf8f1" />
      <path d="M50 29 L 56 30 L 50 32 Z" fill={RED} />
      <path d="M30 58 L 28 68 M 36 57 L 36 68" stroke={RED} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function BambooFace({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <g>
        <Bird />
        <CornerIndex label="1" />
      </g>
    );
  }
  const sticks = BAMBOO_LAYOUTS[rank] ?? [];
  return (
    <g>
      {sticks.map((st, i) => {
        const w = 5.5;
        const top = st.y - st.h / 2;
        return (
          <g key={i} transform={st.rotate ? `rotate(${st.rotate} ${st.x} ${st.y})` : undefined}>
            <rect
              x={st.x - w / 2}
              y={top}
              width={w}
              height={st.h}
              rx={2.5}
              fill={PIP_FILL[st.color]}
            />
            <line
              x1={st.x - w / 2}
              x2={st.x + w / 2}
              y1={st.y}
              y2={st.y}
              stroke="#fbf8f1"
              strokeWidth={1}
            />
            <line
              x1={st.x - w / 2}
              x2={st.x + w / 2}
              y1={top + 2.5}
              y2={top + 2.5}
              stroke="#fbf8f1"
              strokeWidth={0.8}
            />
            <line
              x1={st.x - w / 2}
              x2={st.x + w / 2}
              y1={top + st.h - 2.5}
              y2={top + st.h - 2.5}
              stroke="#fbf8f1"
              strokeWidth={0.8}
            />
          </g>
        );
      })}
      <CornerIndex label={String(rank)} />
    </g>
  );
}

const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];

export function CharactersFace({ rank }: { rank: number }) {
  return (
    <g>
      <text x="30" y="36" textAnchor="middle" fontSize="25" fill={INK} style={GLYPH}>
        {NUMERALS[rank - 1]}
      </text>
      <text x="30" y="68" textAnchor="middle" fontSize="27" fill={RED} style={GLYPH}>
        萬
      </text>
      <CornerIndex label={String(rank)} />
    </g>
  );
}

const WIND_GLYPH = { east: '東', south: '南', west: '西', north: '北' } as const;
const WIND_LETTER = { east: 'E', south: 'S', west: 'W', north: 'N' } as const;

export function WindFace({ wind }: { wind: keyof typeof WIND_GLYPH }) {
  return (
    <g>
      <text x="30" y="55" textAnchor="middle" fontSize="38" fill={INK} style={GLYPH}>
        {WIND_GLYPH[wind]}
      </text>
      <CornerIndex label={WIND_LETTER[wind]} />
    </g>
  );
}

export function DragonFace({ dragon }: { dragon: 'red' | 'green' | 'white' }) {
  if (dragon === 'white') {
    return (
      <g>
        <rect
          x="13"
          y="16"
          width="34"
          height="48"
          rx="3"
          fill="none"
          stroke={BLUE}
          strokeWidth="3.5"
        />
        <rect
          x="19"
          y="22"
          width="22"
          height="36"
          rx="2"
          fill="none"
          stroke={BLUE}
          strokeWidth="1.5"
        />
      </g>
    );
  }
  return (
    <text
      x="30"
      y="56"
      textAnchor="middle"
      fontSize="40"
      fill={dragon === 'red' ? RED : GREEN}
      style={GLYPH}
    >
      {dragon === 'red' ? '中' : '發'}
    </text>
  );
}

const BONUS_GLYPH: Record<string, string> = {
  plum: '梅',
  orchid: '蘭',
  chrysanthemum: '菊',
  bamboo: '竹',
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
};

export function BonusFace({ kind }: { kind: BonusKind }) {
  const color = kind.bonusType === 'flower' ? RED : BLUE;
  return (
    <g>
      <circle cx="30" cy="44" r="20" fill={kind.bonusType === 'flower' ? '#fbecea' : '#e6eef6'} />
      <text x="30" y="56" textAnchor="middle" fontSize="32" fill={color} style={GLYPH}>
        {BONUS_GLYPH[kind.bonus]}
      </text>
      <text
        x="53"
        y="74"
        textAnchor="end"
        fontSize="11"
        fontWeight="700"
        fill={color}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {kind.seatNumber}
      </text>
    </g>
  );
}

export function KindFace({ kind }: { kind: TileKind }): ReactElement {
  switch (kind.category) {
    case 'suit':
      return suitFace(kind);
    case 'honor':
      return honorFace(kind);
    case 'bonus':
      return <BonusFace kind={kind} />;
  }
}

function suitFace(kind: SuitKind) {
  if (kind.suit === 'dots') return <DotsFace rank={kind.rank} />;
  if (kind.suit === 'bamboo') return <BambooFace rank={kind.rank} />;
  return <CharactersFace rank={kind.rank} />;
}

function honorFace(kind: HonorKind) {
  return kind.honorType === 'wind' ? (
    <WindFace wind={kind.honor as keyof typeof WIND_GLYPH} />
  ) : (
    <DragonFace dragon={kind.honor as 'red' | 'green' | 'white'} />
  );
}
