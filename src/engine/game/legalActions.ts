/**
 * Every action a seat may take now (FR-031). Candidates are generated broadly, then kept only if
 * `explainIllegal` finds nothing wrong, so legality has a single definition (G-1).
 */
import { kindOf } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { RuleSet } from '@/engine/rules/types';
import { chowOptions, claimTiles } from './claims';
import { explainIllegal } from './explainIllegal';
import type { GameAction, HandState } from './types';

function candidates(state: HandState, seat: Seat): GameAction[] {
  const p = state.players[seat];
  const out: GameAction[] = [];
  switch (state.phase) {
    case 'awaitingDraw':
      out.push({ type: 'draw', seat });
      break;
    case 'awaitingAction': {
      out.push({ type: 'declareWin', seat });
      const seen = new Set<string>();
      for (const t of p.concealed) {
        const k = kindOf(t);
        if (seen.has(k)) continue;
        seen.add(k);
        const four = p.concealed.filter((x) => kindOf(x) === k);
        if (four.length === 4) out.push({ type: 'declareKong', seat, tiles: four });
        out.push({ type: 'addToPung', seat, tile: t });
      }
      for (const t of p.concealed) out.push({ type: 'discard', seat, tile: t });
      break;
    }
    case 'awaitingClaims':
    case 'robbingWindow': {
      const d = state.lastDiscard;
      if (!d) break;
      out.push({ type: 'claim', seat, claim: 'win', tiles: [...p.concealed] });
      out.push({
        type: 'claim',
        seat,
        claim: 'kong',
        tiles: claimTiles(p.concealed, d.tile, 'kong'),
      });
      out.push({
        type: 'claim',
        seat,
        claim: 'pung',
        tiles: claimTiles(p.concealed, d.tile, 'pung'),
      });
      for (const pair of chowOptions(p.concealed, d.tile))
        out.push({ type: 'claim', seat, claim: 'chow', tiles: pair });
      out.push({ type: 'pass', seat });
      break;
    }
    default:
      break;
  }
  return out;
}

export function legalActions(state: HandState, seat: Seat, rules: RuleSet): GameAction[] {
  return candidates(state, seat).filter((a) => explainIllegal(state, a, rules) === null);
}
