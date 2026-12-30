/**
 * Pip layouts for the original tile artwork (research R11), in a 60 × 80 tile coordinate space.
 * They follow the traditional arrangements so learners can recognise real tiles.
 */

export type PipColor = 'blue' | 'green' | 'red';

export interface DotPip {
  x: number;
  y: number;
  r: number;
  color: PipColor;
}

export interface Stick {
  x: number;
  y: number;
  /** Stick length; width is fixed. */
  h: number;
  color: PipColor;
  /** Rotation in degrees (for the diagonal sticks in the 8). */
  rotate?: number;
}

const d = (x: number, y: number, r: number, color: PipColor): DotPip => ({ x, y, r, color });

export const DOT_LAYOUTS: Record<number, DotPip[]> = {
  1: [d(30, 40, 17, 'blue')],
  2: [d(30, 24, 10.5, 'green'), d(30, 56, 10.5, 'blue')],
  3: [d(16, 21, 8.5, 'blue'), d(30, 40, 8.5, 'red'), d(44, 59, 8.5, 'green')],
  4: [d(19, 25, 9, 'blue'), d(41, 25, 9, 'green'), d(19, 55, 9, 'green'), d(41, 55, 9, 'blue')],
  5: [
    d(18, 22, 8, 'blue'),
    d(42, 22, 8, 'green'),
    d(30, 40, 8, 'red'),
    d(18, 58, 8, 'green'),
    d(42, 58, 8, 'blue'),
  ],
  6: [
    d(20, 18, 7.5, 'green'),
    d(40, 18, 7.5, 'green'),
    d(20, 40, 7.5, 'red'),
    d(40, 40, 7.5, 'red'),
    d(20, 62, 7.5, 'red'),
    d(40, 62, 7.5, 'red'),
  ],
  7: [
    d(15, 14, 6.5, 'green'),
    d(30, 22, 6.5, 'green'),
    d(45, 30, 6.5, 'green'),
    d(20, 50, 6.5, 'red'),
    d(40, 50, 6.5, 'red'),
    d(20, 66, 6.5, 'red'),
    d(40, 66, 6.5, 'red'),
  ],
  8: [
    d(20, 15, 6.5, 'blue'),
    d(40, 15, 6.5, 'blue'),
    d(20, 32, 6.5, 'blue'),
    d(40, 32, 6.5, 'blue'),
    d(20, 49, 6.5, 'blue'),
    d(40, 49, 6.5, 'blue'),
    d(20, 66, 6.5, 'blue'),
    d(40, 66, 6.5, 'blue'),
  ],
  9: [
    d(15, 19, 6.5, 'blue'),
    d(30, 19, 6.5, 'blue'),
    d(45, 19, 6.5, 'blue'),
    d(15, 40, 6.5, 'red'),
    d(30, 40, 6.5, 'red'),
    d(45, 40, 6.5, 'red'),
    d(15, 61, 6.5, 'green'),
    d(30, 61, 6.5, 'green'),
    d(45, 61, 6.5, 'green'),
  ],
};

const s = (x: number, y: number, h: number, color: PipColor, rotate?: number): Stick =>
  rotate === undefined ? { x, y, h, color } : { x, y, h, color, rotate };

/** Bamboo 2–9. The 1 of Bamboo is drawn as a bird (see BambooFace). */
export const BAMBOO_LAYOUTS: Record<number, Stick[]> = {
  2: [s(30, 25, 22, 'blue'), s(30, 55, 22, 'green')],
  3: [s(30, 25, 22, 'blue'), s(20, 55, 22, 'green'), s(40, 55, 22, 'green')],
  4: [s(20, 25, 22, 'blue'), s(40, 25, 22, 'green'), s(20, 55, 22, 'green'), s(40, 55, 22, 'blue')],
  5: [
    s(16, 25, 22, 'green'),
    s(44, 25, 22, 'blue'),
    s(30, 40, 22, 'red'),
    s(16, 55, 22, 'blue'),
    s(44, 55, 22, 'green'),
  ],
  6: [
    s(17, 25, 22, 'green'),
    s(30, 25, 22, 'green'),
    s(43, 25, 22, 'green'),
    s(17, 55, 22, 'blue'),
    s(30, 55, 22, 'blue'),
    s(43, 55, 22, 'blue'),
  ],
  7: [
    s(30, 16, 16, 'red'),
    s(17, 41, 16, 'green'),
    s(30, 41, 16, 'green'),
    s(43, 41, 16, 'green'),
    s(17, 63, 16, 'blue'),
    s(30, 63, 16, 'blue'),
    s(43, 63, 16, 'blue'),
  ],
  8: [
    s(14, 25, 22, 'green'),
    s(46, 25, 22, 'green'),
    s(24, 25, 22, 'green', 30),
    s(36, 25, 22, 'green', -30),
    s(14, 55, 22, 'blue'),
    s(46, 55, 22, 'blue'),
    s(24, 55, 22, 'blue', -30),
    s(36, 55, 22, 'blue', 30),
  ],
  9: [
    s(17, 18, 16, 'red'),
    s(30, 18, 16, 'blue'),
    s(43, 18, 16, 'green'),
    s(17, 40, 16, 'red'),
    s(30, 40, 16, 'blue'),
    s(43, 40, 16, 'green'),
    s(17, 62, 16, 'red'),
    s(30, 62, 16, 'blue'),
    s(43, 62, 16, 'green'),
  ],
};

export const PIP_FILL: Record<PipColor, string> = {
  blue: '#2c5d8f',
  green: '#23634d',
  red: '#a8382e',
};
