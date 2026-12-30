import type { Transition } from 'motion/react';

/**
 * Shared motion for tiles (constitution V.8, T186). Movements are short (≤ 300 ms) and happen only
 * when a tile actually moves: drawn into a hand, discarded, claimed into a set, or moved between
 * groups in a demonstration. Nothing loops. Components that use these sit inside
 * `<MotionConfig reducedMotion="user">`, so with reduced motion on, tiles appear in place.
 */
export const TILE_MOVE: Transition = { type: 'tween', ease: 'easeOut', duration: 0.25 };

/** A tile arriving in a hand, a discard area or a set. */
export const TILE_ENTER = {
  initial: { opacity: 0, scale: 0.7 },
  animate: { opacity: 1, scale: 1 },
  transition: TILE_MOVE,
} as const;

/** A tile drawn into the learner's hand drops in from above. */
export const TILE_DRAW = {
  initial: { opacity: 0, y: -16 },
  animate: { opacity: 1, y: 0 },
  transition: TILE_MOVE,
} as const;
