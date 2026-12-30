import type { Seat } from '@/domain/tiles';
import { HUMAN } from './sessionLogic';

/**
 * Players keep their names all game; their seat wind changes as the deal passes, and the table
 * shows it beside each name.
 */
export const PLAYER_NAME: Record<Seat, string> = {
  east: 'Ming',
  west: 'Lan',
  north: 'Hua',
  south: 'Bo',
  // The learner always sits at HUMAN (south).
  [HUMAN]: 'You',
};

export const TABLE_LABELS: Partial<Record<Seat, string>> = PLAYER_NAME;

/** How a player is named in sentences: "Ming", or "You" for the learner. */
export const SEAT_LABEL = PLAYER_NAME;
