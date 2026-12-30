/**
 * English message templates. `{name}` is replaced by params[name]; `{tiles}` by the names of the
 * explanation's tiles ("Five of Dots and Six of Dots"). Each entry lists the params it may use
 * (contract G-10).
 */
import { describeTile } from '@/domain/tiles';
import type { Explanation } from '../explanation';

export interface Template {
  text: string;
  params: readonly string[];
}

export const TEMPLATES: Record<string, Template> = {
  'content.text': { text: '{text}', params: ['text'] },

  // Tile grouping (US1)
  'tiles.category.correct': { text: 'Yes: {tiles} belongs with the {group}.', params: ['group'] },
  'tiles.category.wrong': {
    text: '{tiles} belongs with the {actual}, not the {chosen}. {why}',
    params: ['actual', 'chosen', 'why'],
  },
  'tiles.match.correct': { text: 'A match: both tiles are {tiles}.', params: [] },
  'tiles.match.wrong': {
    text: 'These two are different: {tiles}. Identical tiles show the same suit and number, or the same honor.',
    params: [],
  },
  'tiles.sort.correct': { text: '{tiles} belongs with the {group}.', params: ['group'] },
  'tiles.sort.wrong': {
    text: '{tiles} doesn’t go with the {chosen}. It belongs with the {actual}. {why}',
    params: ['chosen', 'actual', 'why'],
  },

  // Sets (US2)
  'meld.valid': { text: '{tiles} make a {type}: {why}', params: ['type', 'why'] },
  'meld.wrongType': {
    text: 'That is a {type}, not a {target}. {why}',
    params: ['type', 'target', 'why'],
  },
  'meld.invalid.CC-MELD-CHOW-NO-WRAP': {
    text: '{tiles} are not a Chow: ranks do not wrap around, so 9 is never followed by 1.',
    params: [],
  },
  'meld.invalid.CC-MELD-CHOW-SUITS-ONLY': {
    text: '{tiles} are not a Chow: Winds and Dragons have no numbers, so they can never make a run.',
    params: [],
  },
  'meld.invalid.CC-MELD-CHOW': {
    text: '{tiles} are not a set: a Chow needs three numbers in a row from the same suit.',
    params: [],
  },
  'meld.invalid.CC-MELD-NO-BONUS': {
    text: 'Flowers and Seasons can never be part of a set. Set them aside and use other tiles.',
    params: [],
  },
  'meld.invalid.CC-MELD-SAME-KIND': {
    text: '{tiles} are not a set: Pairs, Pungs and Kongs need identical tiles.',
    params: [],
  },
  'meld.invalid.CC-MELD-SIZE': {
    text: 'A pair has 2 tiles, a Chow or a Pung 3, and a Kong 4. You chose {size}.',
    params: ['size'],
  },

  // Hands (US2)
  'hand.isComplete': { text: '{lead} This hand is complete: {split}.', params: ['lead', 'split'] },
  'hand.notComplete': {
    text: '{lead} This hand cannot be split into four sets and a pair.',
    params: ['lead'],
  },
  'hand.waits.result': {
    text: '{lead} This hand is waiting for {tiles}: a {type} wait.',
    params: ['lead', 'type'],
  },
  'hand.waits.missed': { text: 'You missed {tiles}.', params: [] },
  'hand.waits.wrong': { text: '{tiles} would not complete the hand.', params: [] },

  // Setup (US3)
  'setup.shuffle': { text: 'All 144 tiles are turned face down and shuffled.', params: [] },
  'setup.buildWall': {
    text: 'Each player builds a wall 18 tiles long and 2 high, and the four walls are pushed into a square.',
    params: [],
  },
  'setup.chooseDealer': {
    text: 'Everyone throws two dice. {dealer} throws highest, so {dealer} sits as East and is the dealer.',
    params: ['dealer'],
  },
  'setup.assignSeats': {
    text: 'The seat winds go round counter-clockwise from East: South, then West, then North. Turns go in the same order.',
    params: [],
  },
  'setup.breakWall': {
    text: 'East throws {total}. The wall is broken that many stacks along: tiles are drawn from the break, and the 14 loose tiles sit behind it.',
    params: ['total'],
  },
  'setup.deal': {
    text: 'Everyone takes 13 tiles, 4 at a time and then 1. East takes a 14th tile.',
    params: [],
  },
  'setup.replaceBonus': {
    text: 'Flowers and Seasons are set aside face up and replaced with loose tiles. {replaced}',
    params: ['replaced'],
  },
  'setup.dealerFirstTurn': {
    text: 'East already has 14 tiles, so East starts by discarding without drawing. Then it is {next}’s turn.',
    params: ['next'],
  },
  'setup.wrongStep': {
    text: 'Not yet: first {expected}. {why}',
    params: ['expected', 'why'],
  },
  'setup.wrongDealer': {
    text: '{dealer} threw the highest total, so {dealer} is East and deals.',
    params: ['dealer'],
  },

  // Claims (US3)
  'claim.ok': { text: 'Yes: claim the {tiles} {how}. {why}', params: ['how', 'why'] },
  'claim.better': {
    text: 'You could claim it {how}, but claiming it {best} comes first. {why}',
    params: ['how', 'best', 'why'],
  },
  'claim.missed': { text: 'You could claim the {tiles} {best}. {why}', params: ['best', 'why'] },
  'claim.passOk': {
    text: 'Right: you cannot use the {tiles}, so you pass. {why}',
    params: ['why'],
  },
  'claim.illegal': { text: 'You cannot claim the {tiles} {how}. {why}', params: ['how', 'why'] },
  'claim.priority': {
    text: '{winner} gets the {tiles} {how}. {why}',
    params: ['winner', 'how', 'why'],
  },
  // ── Scoring (US5) ─────────────────────────────────────────────────────────
  'score.correct': {
    text: 'Right: this hand scores {score}. {lines}.',
    params: ['score', 'lines'],
  },
  'score.wrong': {
    text: 'Not quite: the {step} is {expected}, not {given}. {why}',
    params: ['step', 'expected', 'given', 'why'],
  },

  // ── Coaching at the practice table (FR-034) ───────────────────────────────
  'coach.claim.pungAvailable': {
    text: 'Your opponent discarded a tile that matches two tiles in your hand ({tiles}). You may claim it to form a Pung.',
    params: [],
  },
  'coach.claim.kongAvailable': {
    text: 'The discarded {tiles} matches three tiles in your hand. You may claim it to form a Kong, and you then draw a loose tile.',
    params: [],
  },
  'coach.claim.chowAvailable': {
    text: 'The {tiles} was discarded by the player on your left, so you may claim it to finish a Chow.',
    params: [],
  },
  'coach.claim.robAvailable': {
    text: 'Your opponent added the {tiles} to a Pung, and it completes your hand. You may rob the Kong to win.',
    params: [],
  },
  'coach.hand.chowShape': {
    text: 'You have three consecutive {suit} tiles. Keeping these together may help you form a Chow.',
    params: ['suit'],
  },
  'coach.hand.ready': {
    text: 'Your hand is ready: you are waiting for {tiles}. One of those completes it.',
    params: [],
  },
  'coach.win.available': {
    text: 'Your hand is complete. Declare a win (Mahjong!) now: {how}.',
    params: ['how'],
  },
  'coach.hint.draw': {
    text: 'Draw a tile from the wall: every turn starts with a draw.',
    params: [],
  },
  'coach.hint.discard': { text: 'Discard the {tiles}: {why}', params: ['why'] },
  'coach.hint.win': { text: 'Declare a win: your hand is four sets and a pair.', params: [] },
  'coach.hint.kong': {
    text: 'Declare a Kong with the {tiles}: it scores more than a Pung and you draw a loose tile.',
    params: [],
  },
  'coach.hint.claim': { text: 'Claim the {tiles} {how}: {why}', params: ['how', 'why'] },
  'coach.hint.pass': {
    text: 'Pass: claiming the {tiles} would not bring your hand closer to winning, and it would expose part of your hand.',
    params: [],
  },
  'coach.hint.passNothing': { text: 'Pass: you cannot use the {tiles}.', params: [] },
  // Discard advice (US6): clauses about one tile, then sentences that compare two.
  'coach.discard.dead': {
    text: 'every other {tiles} is already visible, so it can never become a set',
    params: [],
  },
  'coach.discard.deadSuit': {
    text: 'every other {tiles} is already visible, so it can never be part of a pair or a Pung, only a Chow',
    params: [],
  },
  'coach.discard.isolatedHonor': {
    text: 'an isolated {tiles} can only become a set if more copies arrive, and {left}',
    params: ['left'],
  },
  'coach.discard.isolatedTerminal': {
    text: 'an isolated {tiles} can only join a Chow as {run}',
    params: ['run'],
  },
  'coach.discard.isolatedSimple': {
    text: 'your {tiles} is on its own but fits {count} different Chows ({runs})',
    params: ['count', 'runs'],
  },
  'coach.discard.pair': {
    text: 'your {tiles} is already a pair, which can become a Pung or be your winning pair',
    params: [],
  },
  'coach.discard.partial': {
    text: 'your {tiles} already works with your {partner} towards a Chow',
    params: ['partner'],
  },
  'coach.discard.complete': { text: 'your {tiles} is part of a complete set', params: [] },
  'coach.discard.ready': {
    text: 'discarding the {tiles} leaves your hand ready, waiting for {waits} ({live} tiles left)',
    params: ['waits', 'live'],
  },
  'coach.discard.accepts': {
    text: 'after discarding the {tiles}, {accepts} tiles left in play would improve your hand',
    params: ['accepts'],
  },
  'coach.discard.compare': {
    text: 'The {tiles} is the better discard: {worse}, while {keep}.',
    params: ['worse', 'keep'],
  },
  'coach.discard.versus': { text: '{worse}, while {keep}.', params: ['worse', 'keep'] },
  'coach.discard.only': { text: 'Discard the {tiles}: {why}.', params: ['why'] },
  'claim.strategy.right': { text: 'Good decision.', params: [] },
  'claim.strategy.wrong': {
    text: '{chosen} is allowed, but it is not the best move here.',
    params: ['chosen'],
  },
  'discard.correct': { text: 'Good choice. {why}', params: ['why'] },
  'discard.wrong': {
    text: 'Keep the {tiles} for now. {why} Try another tile.',
    params: ['why'],
  },
  'coach.why.claimBetter': { text: 'it brings your hand one step closer to winning.', params: [] },
  'coach.why.claimValuable': {
    text: 'a Pung of Dragons, your seat wind or the prevailing wind scores extra.',
    params: [],
  },

  // ── Why can't I…? (FR-035) ────────────────────────────────────────────────
  'illegal.CC-TURN-ORDER': {
    text: 'It is not the moment for that: play goes East, South, West, North.',
    params: [],
  },
  'illegal.CC-TURN-ORDER.handOver': {
    text: 'This hand is over. Start another hand to keep playing.',
    params: [],
  },
  'illegal.CC-TURN-DRAW': {
    text: 'You draw only at the start of your turn, before you discard.',
    params: [],
  },
  'illegal.CC-TURN-DISCARD': {
    text: 'You discard once per turn, after drawing (or claiming) a tile.',
    params: [],
  },
  'illegal.CC-TURN-DISCARD.notInHand': {
    text: 'You can only discard a tile from your own concealed hand.',
    params: [],
  },
  'illegal.CC-TURN-NOT-YOUR-TURN': {
    text: 'It is not your turn. Wait until the turn marker reaches you, or until someone discards a tile you can claim.',
    params: [],
  },
  'illegal.CC-CLAIM-WINDOW': {
    text: 'A tile can be claimed only just after it is discarded.',
    params: [],
  },
  'illegal.CC-CLAIM-WINDOW.ownDiscard': {
    text: 'You cannot claim a tile you discarded yourself.',
    params: [],
  },
  'illegal.CC-CLAIM-WINDOW.alreadyDecided': {
    text: 'You have already decided about this discard.',
    params: [],
  },
  'illegal.CC-CLAIM-WINDOW.tilesNotHeld': {
    text: 'You need the matching tiles in your concealed hand.',
    params: [],
  },
  'illegal.CC-CLAIM-CHOW-FROM-LEFT': {
    text: 'A Chow can be claimed only from the player on your left, the one who plays just before you.',
    params: [],
  },
  'illegal.CC-CLAIM-PUNG-ANY': {
    text: 'To claim a Pung you need two tiles that match the discard.',
    params: [],
  },
  'illegal.CC-CLAIM-KONG-ANY': {
    text: 'To claim a Kong you need three tiles that match the discard.',
    params: [],
  },
  'illegal.CC-CLAIM-PRIORITY': {
    text: 'When several players want a tile, a win beats a Pung or Kong, which beats a Chow.',
    params: [],
  },
  'illegal.CC-CLAIM-MULTIPLE-WIN': {
    text: 'When two players can win on a tile, the one next in turn after the discarder takes it.',
    params: [],
  },
  'illegal.CC-KONG-CONCEALED': {
    text: 'A concealed Kong needs all four copies in your hand, on your turn.',
    params: [],
  },
  'illegal.CC-KONG-ADDED': {
    text: 'You can add a tile only to a Pung you have exposed, on your own turn.',
    params: [],
  },
  'illegal.CC-KONG-REPLACEMENT': {
    text: 'A Kong needs a replacement draw, and the live wall has no tiles left.',
    params: [],
  },
  'illegal.CC-KONG-ROBBING': {
    text: 'The tile added to a Kong can be taken only to win.',
    params: [],
  },
  'illegal.CC-WALL-EXHAUSTED': {
    text: 'The wall is empty: the last discard can be claimed only to win.',
    params: [],
  },
  'illegal.CC-HAND-FOUR-SETS-PAIR': {
    text: 'Your hand is not complete yet: a winning hand is four sets and a pair.',
    params: [],
  },
  'illegal.CC-HAND-WAITS': { text: 'That tile would not complete your hand.', params: [] },
  'illegal.CC-TILES-SET': { text: 'That is not one of the 144 tiles in the set.', params: [] },
  'illegal.CC-MELD-PAIR': { text: 'A pair is two identical tiles.', params: [] },
  'illegal.CC-MELD-PUNG': { text: 'A Pung is three identical tiles.', params: [] },
  'illegal.CC-MELD-KONG': { text: 'A Kong is four identical tiles.', params: [] },
  'illegal.CC-MELD-CHOW': { text: 'A Chow is three numbers in a row in one suit.', params: [] },
  'illegal.CC-MELD-CHOW-NO-WRAP': {
    text: 'A Chow cannot wrap from 9 back round to 1.',
    params: [],
  },
  'illegal.CC-MELD-CHOW-SUITS-ONLY': {
    text: 'Only suit tiles form Chows; honors cannot.',
    params: [],
  },
  'illegal.CC-MELD-NO-BONUS': { text: 'Flowers and Seasons are never part of a set.', params: [] },
  'illegal.CC-MELD-SAME-KIND': {
    text: 'The tiles in a Pung or Kong must all be identical.',
    params: [],
  },
  'illegal.CC-MELD-SIZE': { text: 'That is the wrong number of tiles for this set.', params: [] },
  'illegal.CC-SETUP-WALL': { text: 'That breaks the rules for building the wall.', params: [] },
  'illegal.CC-SETUP-DEALER': { text: 'The dealer is chosen by the dice.', params: [] },
  'illegal.CC-SETUP-DEAL': { text: 'Everyone gets 13 tiles; the dealer gets 14.', params: [] },
  'illegal.CC-SETUP-BONUS-REPLACE': {
    text: 'Flowers and Seasons are set aside and replaced at once.',
    params: [],
  },
};

// ── Hong Kong lessons (feature 002, contracts/learning-content-hk.md) ────────
const HK_LESSON_TEMPLATES: Record<string, Template> = {
  'faan.missed': {
    text: 'Not quite: you missed {pattern}, worth {faan} faan here.',
    params: ['pattern', 'faan'],
  },
  'faan.wrongPattern': {
    text: 'Not quite: {pattern} does not apply to this hand.',
    params: ['pattern'],
  },
  'faan.wrongTotal': {
    text: 'The patterns are right, but they add up to {sum} = {faan} faan.',
    params: ['sum', 'faan'],
  },
  'faan.wrongTotalCapped': {
    text: 'The patterns are right: {sum} = {total} faan, which is over the limit, so the hand counts as {faan}.',
    params: ['sum', 'total', 'faan'],
  },
  'faan.correct': {
    text: 'Right: {patterns}, {faan} faan in all.',
    params: ['patterns', 'faan'],
  },
  'hand.validWin': {
    text: '{lead} It is complete ({split}) and worth {faan} faan, at least the {minimum} you need: a valid win.',
    params: ['lead', 'split', 'faan', 'minimum'],
  },
  'hand.belowMinimum': {
    text: '{lead} It is complete ({split}), but only {faan} faan; you need {minimum}. Not a valid win.',
    params: ['lead', 'split', 'faan', 'minimum'],
  },
  'discard.faanKeeps': {
    text: 'Good choice. Without the {tiles} your hand still has a way to {minimum} faan or more (about {faan}), through {routes}.',
    params: ['minimum', 'faan', 'routes'],
  },
  'discard.faanLoses': {
    text: 'Keep the {tiles} for now: without it your hand has no clear way to {minimum} faan, so it could never win. Try another tile.',
    params: ['minimum'],
  },
  'discard.faanWorse': {
    text: 'The {tiles} keeps a way to the minimum, but the {better} is an even better discard: it helps your hand less. Try another tile.',
    params: ['better'],
  },
  'score.faanCorrect': {
    text: 'Correct! {lines}: {faan} faan, a base of {base}.',
    params: ['lines', 'faan', 'base'],
  },
};
Object.assign(TEMPLATES, HK_LESSON_TEMPLATES);

// ── Hong Kong (faan) coaching (FR-HK-011, T040) ─────────────────────────────
const HK_TEMPLATES: Record<string, Template> = {
  'hk.outlook': {
    text: 'Faan check: your hand can reach about {faan} faan, through {routes}. You need at least {minimum} to win.',
    params: ['faan', 'routes', 'minimum'],
  },
  'hk.outlookShort': {
    text: 'Faan check: your hand has no clear way to {minimum} faan yet. Look for Pungs of Dragons or your winds, one suit, or keep the hand concealed.',
    params: ['minimum'],
  },
  'hk.claimWarning': {
    text: 'Careful: claiming the {tiles} {how} would expose your hand and leave no clear way to {minimum} faan, the least you need to win.',
    params: ['how', 'minimum'],
  },
  'hk.belowMinimum': {
    text: 'Your hand is complete, but only {faan} faan; you need {minimum}. Keep playing and build a pattern worth more faan.',
    params: ['faan', 'minimum'],
  },
  'hk.readyTooFew': {
    text: 'Your hand is ready, but no tile would make it worth {minimum} faan. Change it towards a faan pattern.',
    params: ['minimum'],
  },
  'hk.readyLegal': {
    text: 'Your hand is ready: {tiles} would make a win worth at least {minimum} faan.',
    params: ['minimum'],
  },
  'hk.hint.win': {
    text: 'Declare a win: your hand is complete and worth {faan} faan, at least the {minimum} you need.',
    params: ['faan', 'minimum'],
  },
  'hk.hint.kong': {
    text: 'Declare a Kong with the {tiles}: it counts as a Pung for every faan pattern, and you draw a replacement tile.',
    params: [],
  },
  'hk.hint.discard': {
    text: 'Discard the {tiles}: it keeps your hand closest to a win worth {minimum} faan, through {routes}.',
    params: ['minimum', 'routes'],
  },
  'hk.hint.pass': {
    text: 'Pass: claiming the {tiles} would expose your hand without bringing a {minimum}-faan win closer.',
    params: ['minimum'],
  },
  'hk.why.claimRoute': {
    text: 'it brings your hand closer to winning and keeps a way to {minimum} faan, through {routes}.',
    params: ['minimum', 'routes'],
  },
  'illegal.HK-WIN-MINIMUM-FAAN': {
    text: 'Your hand is complete, but only {faan} faan; you need {minimum}. Keep playing and build a pattern worth more faan.',
    params: ['faan', 'minimum'],
  },
};

// Every other refusal reads the same under Hong Kong rules as under Chinese Classical: the shared
// mechanics are the same (docs/rules/comparison.md, "What stays the same"); only the rule id cited
// differs.
for (const [id, t] of Object.entries(TEMPLATES))
  if (id.startsWith('illegal.CC-')) HK_TEMPLATES[id.replace('illegal.CC-', 'illegal.HK-')] = t;
Object.assign(TEMPLATES, HK_TEMPLATES);

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1] ?? ''}`;
}

/** Renders an explanation as plain English text. Unknown templates are a programming error. */
export function renderExplanation(e: Explanation): string {
  const template = TEMPLATES[e.templateId];
  if (!template) throw new Error(`Unknown explanation template: ${e.templateId}`);
  const tiles = joinNames((e.tiles ?? []).map((t) => describeTile(t).nameEn));
  return template.text
    .replace(/\{tiles\}/g, tiles)
    .replace(/\{(\w+)\}/g, (_, name: string) => String(e.params?.[name] ?? ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Placeholders used in a template string, excluding {tiles}. */
export function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1] as string).filter((n) => n !== 'tiles');
}
