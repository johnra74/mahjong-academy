import type { Seat } from '@/domain/tiles';
import type { OutcomeSummary } from '@/engine/rules/types';

/**
 * HK-ROTATION (D12): the dealer keeps the deal after winning and after a drawn hand; otherwise
 * the deal passes to the next player in turn order.
 */
export function dealerRotation(
  dealer: Seat,
  outcome: OutcomeSummary,
): 'dealerStays' | 'dealPasses' {
  if (outcome.type === 'draw') return 'dealerStays';
  return outcome.winner === dealer ? 'dealerStays' : 'dealPasses';
}
