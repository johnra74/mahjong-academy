/**
 * Setting up one hand (FR-026; Rules Reference CC-SETUP-*). `setupSteps` records every stage for
 * the Module 4 demonstration and simulation; `dealHand` is its final state, so the two can never
 * disagree.
 */
import { SEATS, getKind, kindOf } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import type { RuleSet } from '@/engine/rules/types';
import { createRng, deriveSeed } from './rng';
import { nextSeat, seatsFrom } from './seats';
import { breakStack, breakWall, drawLive, drawLoose, shuffledTiles, throwDice } from './wall';
import type { HandSetupOptions, HandState, Player, SetupStep, Wall } from './types';

/** For states the rules guarantee (the wall cannot run out during the deal). */
export function must<T>(value: T | undefined, message: string): T {
  if (value === undefined) throw new Error(message);
  return value;
}

export const isBonus = (t: TileId): boolean => getKind(kindOf(t)).category === 'bonus';

function emptyPlayers(opts: HandSetupOptions): Record<Seat, Player> {
  const entries = SEATS.map((seat): [Seat, Player] => [
    seat,
    {
      seat,
      controller: opts.humanSeat === seat ? 'human' : 'computer',
      concealed: [],
      melds: [],
      bonus: [],
      discards: [],
      taken: [],
    },
  ]);
  return Object.fromEntries(entries) as Record<Seat, Player>;
}

const clone = (s: HandState): HandState => structuredClone(s);

/**
 * Dice for choosing the first East (CC-SETUP-DEALER): each seat throws until one total is
 * highest. The throws are then given to the seats so that the requested dealer holds the highest,
 * keeping a replayed game identical.
 */
export function dealerDice(opts: HandSetupOptions): Record<Seat, [number, number]> {
  const rng = createRng(deriveSeed(opts.seed, 1));
  for (;;) {
    const throws = SEATS.map(() => throwDice(rng));
    const totals = throws.map(([a, b]) => a + b);
    const best = Math.max(...totals);
    if (totals.filter((t) => t === best).length !== 1) continue;
    const top = totals.indexOf(best);
    const order = seatsFrom(opts.dealer);
    const rest = throws.filter((_, i) => i !== top);
    return Object.fromEntries([
      [order[0], throws[top]],
      ...order.slice(1).map((s, i) => [s, rest[i]]),
    ]) as Record<Seat, [number, number]>;
  }
}

export function setupSteps(opts: HandSetupOptions, rules: RuleSet): SetupStep[] {
  const rng = createRng(opts.seed);
  const tiles = shuffledTiles(rng);
  const wallDice = throwDice(rng);
  const full: Wall = { live: tiles, loose: [], seed: opts.seed };
  const state: HandState = {
    ruleSetId: rules.id,
    roundWind: opts.roundWind,
    dealer: opts.dealer,
    players: emptyPlayers(opts),
    wall: full,
    turn: opts.dealer,
    phase: 'dealing',
    pendingClaims: {},
    history: [],
  };
  const steps: SetupStep[] = [];
  const push = (step: Omit<SetupStep, 'state'>) => steps.push({ ...step, state: clone(state) });

  push({ id: 'shuffle', captionKey: 'setup.shuffle' });
  push({ id: 'buildWall', captionKey: 'setup.buildWall' });
  push({ id: 'chooseDealer', captionKey: 'setup.chooseDealer', dice: dealerDice(opts) });
  push({ id: 'assignSeats', captionKey: 'setup.assignSeats' });

  const total = wallDice[0] + wallDice[1];
  const side = SEATS.indexOf(opts.dealer);
  state.wall = breakWall(tiles, breakStack(total, side), rules, opts.seed);
  push({
    id: 'breakWall',
    captionKey: 'setup.breakWall',
    params: { total: String(total) },
    dice: { [opts.dealer]: wallDice },
  });

  // Deal: 4 tiles at a time three times round, then 1 each, then 1 more for the dealer.
  const order = seatsFrom(opts.dealer);
  const take = (seat: Seat, n: number) => {
    for (let i = 0; i < n; i++) {
      const d = must(drawLive(state.wall), 'The wall ran out while dealing');
      state.wall = d.wall;
      state.players[seat].concealed.push(d.tile);
    }
  };
  for (let round = 0; round < 3; round++) for (const s of order) take(s, 4);
  for (const s of order) take(s, 1);
  take(opts.dealer, 1);
  push({ id: 'deal', captionKey: 'setup.deal' });

  // Replace bonus tiles, dealer first, round and round until nobody holds one.
  state.phase = 'replacingBonus';
  let replaced = 0;
  for (let changed = true; changed;) {
    changed = false;
    for (const s of order) {
      const p = state.players[s];
      while (p.concealed.some(isBonus)) {
        const i = p.concealed.findIndex(isBonus);
        p.bonus.push(...p.concealed.splice(i, 1));
        const d = must(drawLoose(state.wall), 'No loose tile left to replace a bonus tile');
        state.wall = d.wall;
        p.concealed.push(d.tile);
        replaced++;
        changed = true;
      }
    }
  }
  push({
    id: 'replaceBonus',
    captionKey: 'setup.replaceBonus',
    params: { count: String(replaced) },
  });

  state.phase = 'awaitingAction';
  state.turn = opts.dealer;
  push({
    id: 'dealerFirstTurn',
    captionKey: 'setup.dealerFirstTurn',
    params: { next: nextSeat(opts.dealer) },
  });
  return steps;
}

/** A freshly dealt hand: the dealer holds 14 tiles and must discard first (G-2). */
export function dealHand(opts: HandSetupOptions, rules: RuleSet): HandState {
  return must(setupSteps(opts, rules).at(-1), 'setupSteps returned no steps').state;
}
