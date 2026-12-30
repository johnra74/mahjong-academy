/**
 * The Hong Kong rule set (Old Style, 港式麻雀), as approved in docs/rules/hong-kong.md v1.0
 * (2026-12-29).
 */
import { HK_RULE_TABLE } from '@/engine/rules/ruleIds';
import type { RuleSet } from '@/engine/rules/types';
import { LIMIT_HANDS } from './limitHands';
import { dealerRotation } from './rotation';
import { LIMIT, MINIMUM_FAAN, STARTING_SCORE, scoreHand } from './scoring';
import { settle } from './settlement';

export const hongKong: RuleSet = {
  id: 'hong-kong',
  displayName: 'Hong Kong Mahjong',
  scoringUnit: 'faan',
  /** HK-WIN-MINIMUM-FAAN (D1). */
  minimumToWin: MINIMUM_FAAN,
  ruleIds: HK_RULE_TABLE,
  rulesDocument: 'docs/rules/hong-kong.md',
  limitHands: LIMIT_HANDS,
  /** HK-CLAIM-PRIORITY. */
  claimPriority: ['win', 'pung', 'kong', 'chow'],
  /** HK-CLAIM-CHOW-FROM-LEFT. */
  chowFromPreviousSeatOnly: true,
  /** The head bump, HK-CLAIM-MULTIPLE-WIN (D13). */
  multipleWinResolution: 'nextInTurnOrder',
  /** 14 tiles, topped up (HK-SETUP-WALL, D14). */
  deadWallSize: 14,
  /** Added Kongs only (HK-KONG-ROBBING). */
  allowRobbingKong: true,
  /** HK-SCORE-START (D15). */
  startingScore: STARTING_SCORE,
  /** HK-LIMIT, in faan (D2). */
  limit: LIMIT,
  scoreHand,
  /** Losers score nothing: they only pay the winner (HK-PAY-DISCARD). */
  scoreLoser: () => 0,
  settle,
  dealerRotation,
};
