/**
 * The Chinese Classical rule set (FR-005, research R6), as settled in the Rules Reference
 * (docs/rules/chinese-classical.md v1.0).
 */
import { CC_RULE_TABLE } from '@/engine/rules/ruleIds';
import type { RuleSet } from '@/engine/rules/types';
import { LIMIT_HANDS } from './limitHands';
import { dealerRotation } from './rotation';
import { LIMIT, STARTING_SCORE, scoreHand, scoreLoserHand } from './scoring';
import { settle } from './settlement';

export const chineseClassical: RuleSet = {
  id: 'chinese-classical',
  displayName: 'Chinese Classical Mahjong',
  scoringUnit: 'points',
  /** No minimum: any complete hand may be won. */
  minimumToWin: 0,
  ruleIds: CC_RULE_TABLE,
  rulesDocument: 'docs/rules/chinese-classical.md',
  limitHands: LIMIT_HANDS,
  claimPriority: ['win', 'pung', 'kong', 'chow'],
  chowFromPreviousSeatOnly: true,
  multipleWinResolution: 'nextInTurnOrder',
  /** 14 tiles, topped up after each loose tile (Rules Reference CC-SETUP-WALL). */
  deadWallSize: 14,
  /** Added Kongs only (CC-KONG-ROBBING). */
  allowRobbingKong: true,
  /** CC-SCORE-START. */
  startingScore: STARTING_SCORE,
  /** CC-LIMIT. */
  limit: LIMIT,
  scoreHand,
  scoreLoser: (hand) => scoreLoserHand(hand).finalScore,
  settle,
  dealerRotation,
};
