/**
 * Content lint (contracts/learning-content.md L-1 to L-9; feature 002 adds L-10 to L-12 and runs
 * L-7 under each lesson's rule set). Runs over every available module and
 * fails `npm test` on any problem, so lessons stay accurate and complete.
 */
import { describe, expect, it } from 'vitest';
import { isTileKindId } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { HK_RULES, isRuleId } from '@/engine/rules/ruleIds';
import type { RuleSet } from '@/engine/rules/types';
import { lessonRules } from '../engine/lessonRules';
import ccMarkdown from '../../../docs/rules/chinese-classical.md?raw';
import comparisonMarkdown from '../../../docs/rules/comparison.md?raw';
import hkMarkdown from '../../../docs/rules/hong-kong.md?raw';
import { answerKey, verifyClaims } from '../engine/answerKey';
import '../engine/graders';
import { scoreLessonHand } from '../engine/grade.score';
import { isGradable } from '../engine/grade';
import { COVERAGE_MAP } from './coverage-map';
import { CURRICULUM, MODULE_META, allLessons } from './curriculum';
import { GLOSSARY } from './glossary';
import { parseMarkup, wordCount } from './markup';
import type { ContentClaims, DemoState, Exercise, Lesson, ScoredHand, VisualRef } from './types';

const lessons = allLessons(CURRICULUM);
const modules = CURRICULUM.modules.filter((m) => m.available);
const VARIANT_NAMES = /hong kong|riichi|american/i;

function exerciseTexts(e: Exercise): string[] {
  const texts = [e.prompt, ...e.hints, e.successText ?? ''];
  if (e.kind === 'multipleChoice') for (const o of e.options) texts.push(o.text, o.feedback);
  return texts;
}

function lessonTexts(l: Lesson): string[] {
  return [
    l.title,
    ...l.objectives,
    ...l.explanation.map((s) => s.text),
    ...l.explanation.map((s) => s.visual?.caption ?? ''),
    ...l.demonstration.steps.map((s) => s.caption),
    ...exerciseTexts(l.exercise),
    ...l.knowledgeCheck.questions.flatMap(exerciseTexts),
  ];
}

function tilesOfState(state: DemoState): TileKindId[] {
  if (state.kind === 'score') return [...state.scored.hand, ...(state.scored.exposed ?? []).flat()];
  return state.kind === 'tray' ? state.groups.flatMap((g) => g.tiles) : [];
}

interface Claim {
  where: string;
  claims: ContentClaims;
  tiles: TileKindId[];
  /** For a score state: the hand, scored by the engine instead of read from tiles. */
  scored?: ScoredHand;
}

const HK_IDS = new Set<string>(Object.values(HK_RULES));
const isAnyRuleId = (id: string) => isRuleId(id) || HK_IDS.has(id);

function check(c: Claim, rules: RuleSet): string[] {
  if (!c.scored) return verifyClaims(c.claims, c.tiles, rules);
  try {
    const s = scoreLessonHand(c.scored, rules);
    return c.claims.score !== undefined && c.claims.score !== s.finalScore
      ? [`claims score ${c.claims.score}, engine says ${s.finalScore}`]
      : [];
  } catch (err) {
    return [(err as Error).message];
  }
}

/** Every (claims, tiles) pair stated in a lesson. */
function claimsOf(l: Lesson): Claim[] {
  const out: Claim[] = [];
  const fromState = (where: string, state: DemoState | VisualRef, claims?: ContentClaims) => {
    // Every score state is scored, so a hand the engine cannot score fails even without a claim.
    if (state.kind === 'score')
      out.push({ where, claims: claims ?? {}, tiles: tilesOfState(state), scored: state.scored });
    else if (claims) out.push({ where, claims, tiles: tilesOfState(state) });
    if (state.kind === 'tray') {
      state.groups.forEach(
        (g, i) =>
          g.claims && out.push({ where: `${where} group ${i}`, claims: g.claims, tiles: g.tiles }),
      );
    }
  };
  l.demonstration.steps.forEach((s, i) => fromState(`demo step ${i + 1}`, s.state, s.claims));
  l.explanation.forEach(
    (s, i) => s.visual && fromState(`explanation step ${i + 1}`, s.visual, s.visual.claims),
  );
  return out;
}

function allTileRefs(l: Lesson): string[] {
  const refs = lessonTexts(l).flatMap((t) =>
    parseMarkup(t).flatMap((s) => (s.type === 'tile' ? [s.kind] : [])),
  );
  return refs;
}

describe('content lint', () => {
  it('L-1: 8 core modules in FR-012 order, then the Hong Kong module', () => {
    expect(CURRICULUM.modules.map((m) => m.id)).toEqual([
      'm1',
      'm2',
      'm3',
      'm4',
      'm5',
      'm6',
      'm7',
      'm8',
      'hk',
    ]);
    expect(CURRICULUM.modules.map((m) => m.title)).toEqual(MODULE_META.map((m) => m.title));
    const hk = CURRICULUM.modules.find((m) => m.id === 'hk');
    expect(hk?.track).toBe('hong-kong');
    expect(hk?.requires).toEqual(['m1', 'm2', 'm3', 'm4', 'm5', 'm6']);
    expect(hk?.lessons.every((l) => l.ruleSet === 'hong-kong')).toBe(true);
    expect(
      CURRICULUM.modules.filter((m) => m.id !== 'hk').every((m) => (m.track ?? 'core') === 'core'),
    ).toBe(true);
  });

  it('L-1: every brief topic of an available module maps to an existing lesson', () => {
    const ids = new Set(lessons.map((l) => l.id));
    const problems: string[] = [];
    for (const m of modules) {
      for (const [topic, lessonIds] of Object.entries(COVERAGE_MAP[m.id])) {
        if (lessonIds.length === 0) problems.push(`${m.id}: "${topic}" has no lesson`);
        for (const id of lessonIds)
          if (!ids.has(id)) problems.push(`${m.id}: "${topic}" maps to unknown lesson ${id}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('lesson ids follow <module>-l<order>-<slug> and are in order', () => {
    for (const m of modules) {
      m.lessons.forEach((l, i) => {
        expect(l.moduleId).toBe(m.id);
        expect(l.order).toBe(i + 1);
        expect(l.id).toMatch(new RegExp(`^${m.id}-l${i + 1}-[a-z0-9-]+$`));
      });
    }
  });

  it('L-2: every lesson has all six parts', () => {
    for (const l of lessons) {
      expect(l.objectives.length, `${l.id} objectives`).toBeGreaterThan(0);
      expect(l.explanation.length, `${l.id} explanation`).toBeGreaterThan(0);
      expect(l.demonstration.steps.length, `${l.id} demonstration`).toBeGreaterThan(0);
      expect(l.exercise.prompt.length, `${l.id} exercise`).toBeGreaterThan(0);
      expect(l.knowledgeCheck.questions.length, `${l.id} knowledge check`).toBeGreaterThan(0);
    }
  });

  it('L-3: no explanation step is longer than 120 words', () => {
    const long = lessons.flatMap((l) =>
      l.explanation
        .map((s, i) => ({ id: `${l.id} step ${i + 1}`, words: wordCount(s.text) }))
        .filter((x) => x.words > 120),
    );
    expect(long).toEqual([]);
  });

  it('L-4: every term is in the glossary and introduced before it is used', () => {
    const glossary = new Map(GLOSSARY.map((t) => [t.id, t]));
    const problems: string[] = [];
    const introduced = new Set<string>();
    for (const l of lessons) {
      for (const id of l.introducesTerms) {
        const term = glossary.get(id);
        if (!term) problems.push(`${l.id} introduces "${id}", which is not in the glossary`);
        else if (term.introducedIn !== l.id)
          problems.push(`glossary says "${id}" is introduced in ${term.introducedIn}, not ${l.id}`);
        introduced.add(id);
      }
      for (const text of lessonTexts(l)) {
        for (const seg of parseMarkup(text)) {
          if (seg.type !== 'term') continue;
          if (!glossary.has(seg.id)) problems.push(`${l.id} uses unknown term "${seg.id}"`);
          else if (!introduced.has(seg.id))
            problems.push(`${l.id} uses "${seg.id}" before it is introduced`);
        }
      }
    }
    for (const t of GLOSSARY)
      if (!lessons.some((l) => l.id === t.introducedIn))
        problems.push(`glossary "${t.id}" points to unknown lesson`);
    expect(problems).toEqual([]);
  });

  it('L-5: every tile reference and rule reference exists', () => {
    const problems: string[] = [];
    for (const l of lessons) {
      for (const k of allTileRefs(l))
        if (!isTileKindId(k)) problems.push(`${l.id}: unknown tile {tile:${k}}`);
      for (const r of l.ruleRefs)
        if (!isAnyRuleId(r)) problems.push(`${l.id}: unknown rule ${String(r)}`);
    }
    expect(problems).toEqual([]);
  });

  it('L-6: hints and feedback everywhere', () => {
    const problems: string[] = [];
    for (const l of lessons) {
      for (const [where, e] of [
        ['exercise', l.exercise],
        ...l.knowledgeCheck.questions.map((q) => [q.id, q]),
      ] as [string, Exercise][]) {
        if (e.hints.length < 1 || e.hints.some((h) => !h.trim()))
          problems.push(`${l.id} ${where}: needs at least one hint`);
        if (!isGradable(e.kind))
          problems.push(`${l.id} ${where}: kind "${e.kind}" has no grader yet`);
        if (e.kind === 'multipleChoice') {
          if (!e.options.some((o) => o.correct))
            problems.push(`${l.id} ${where}: no correct option`);
          for (const o of e.options)
            if (!o.feedback.trim())
              problems.push(`${l.id} ${where}: option ${o.id} has no feedback`);
          if (new Set(e.options.map((o) => o.id)).size !== e.options.length)
            problems.push(`${l.id} ${where}: duplicate option ids`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('L-7: authored answers and content claims agree with the engine', () => {
    const problems: string[] = [];
    for (const l of lessons) {
      const rules = lessonRules(l);
      const items: [string, Exercise][] = [
        ['exercise', l.exercise],
        ...l.knowledgeCheck.questions.map((q) => [q.id, q] as [string, Exercise]),
      ];
      for (const [where, e] of items) {
        try {
          const key = answerKey(e, rules);
          if (e.expected !== undefined && JSON.stringify(e.expected) !== JSON.stringify(key)) {
            problems.push(
              `${l.id} ${where}: expected ${JSON.stringify(e.expected)} but the engine says ${JSON.stringify(key)}`,
            );
          }
        } catch (err) {
          problems.push(`${l.id} ${where}: ${(err as Error).message}`);
        }
      }
      for (const c of claimsOf(l))
        for (const p of check(c, rules)) problems.push(`${l.id} ${c.where}: ${p}`);
      for (const c of claimsOf(l)) {
        if (c.claims.score !== undefined && l.moduleId !== 'm8' && l.moduleId !== 'hk')
          problems.push(`${l.id} ${c.where}: score claims belong in m8 or hk`);
      }
    }
    // Every module's test-out answers agree with the engine, graded by its lessons' rule set.
    for (const m of modules) {
      const rules = lessonRules(m.lessons[0]);
      for (const q of m.testOut.questions) {
        try {
          const key = answerKey(q, rules);
          if (q.expected !== undefined && JSON.stringify(q.expected) !== JSON.stringify(key))
            problems.push(
              `${m.id} test-out ${q.id}: expected ${JSON.stringify(q.expected)} but the engine says ${JSON.stringify(key)}`,
            );
        } catch (err) {
          problems.push(`${m.id} test-out ${q.id}: ${(err as Error).message}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('L-8: other variants are named only in variant asides (and Hong Kong in its own lessons)', () => {
    const problems = lessons.flatMap((l) =>
      lessonTexts(l)
        .filter((t) =>
          l.ruleSet === 'hong-kong' ? /riichi|american/i.test(t) : VARIANT_NAMES.test(t),
        )
        .map((t) => `${l.id}: "${t.slice(0, 60)}…"`),
    );
    for (const l of lessons) {
      for (const a of l.asides ?? [])
        if (a.tag !== 'variant-aside' && VARIANT_NAMES.test(a.text))
          problems.push(`${l.id}: variant name in a ${a.tag} aside`);
    }
    expect(problems).toEqual([]);
  });

  it('L-9: 5 questions per lesson check, 10 per module test-out, unique question ids', () => {
    const problems: string[] = [];
    const ids = new Set<string>();
    for (const m of modules) {
      if (m.testOut.questions.length !== 10)
        problems.push(`${m.id} test-out has ${m.testOut.questions.length} questions`);
      for (const l of m.lessons) {
        if (l.knowledgeCheck.questions.length !== 5)
          problems.push(`${l.id} has ${l.knowledgeCheck.questions.length} questions`);
      }
      for (const q of [
        ...m.testOut.questions,
        ...m.lessons.flatMap((l) => l.knowledgeCheck.questions),
      ]) {
        if (ids.has(q.id)) problems.push(`duplicate question id ${q.id}`);
        ids.add(q.id);
      }
    }
    expect(problems).toEqual([]);
  });

  it('L-10: a lesson cites only its own variant’s rules and terms', () => {
    const glossary = new Map(GLOSSARY.map((t) => [t.id, t]));
    const problems: string[] = [];
    for (const l of lessons) {
      const own = l.ruleSet ?? 'chinese-classical';
      const prefix = own === 'hong-kong' ? 'HK-' : 'CC-';
      for (const r of l.ruleRefs)
        if (!String(r).startsWith(prefix)) problems.push(`${l.id}: cites ${String(r)}`);
      for (const text of lessonTexts(l))
        for (const seg of parseMarkup(text)) {
          if (seg.type !== 'term') continue;
          const v = glossary.get(seg.id)?.variant;
          if (v && v !== own) problems.push(`${l.id}: uses the ${v} term "${seg.id}"`);
        }
      for (const id of l.introducesTerms) {
        const v = glossary.get(id)?.variant;
        if (v && v !== own) problems.push(`${l.id}: introduces the ${v} term "${id}"`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('L-11: every Hong Kong term has a Chinese name and is introduced in a Hong Kong lesson', () => {
    const byId = new Map(lessons.map((l) => [l.id, l]));
    const problems = GLOSSARY.filter((t) => t.variant === 'hong-kong').flatMap((t) => [
      ...(t.zh ? [] : [`${t.id} has no zh`]),
      ...(byId.get(t.introducedIn)?.ruleSet === 'hong-kong'
        ? []
        : [`${t.id} is introduced outside the Hong Kong module`]),
    ]);
    expect(GLOSSARY.some((t) => t.variant === 'hong-kong')).toBe(true);
    expect(problems).toEqual([]);
  });

  it('L-12: every rule id the comparison page cites has a section in its own Rules Reference', () => {
    const anchors = (md: string) =>
      new Set([...md.matchAll(/\{#([A-Z0-9-]+)\}/g)].map((m) => m[1]));
    const cc = anchors(ccMarkdown);
    const hk = anchors(hkMarkdown);
    const cited = [...new Set(comparisonMarkdown.match(/\b(?:CC|HK)-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g))];
    expect(cited.length).toBeGreaterThan(20);
    const problems = cited.filter((id) => !(id.startsWith('HK-') ? hk : cc).has(id));
    expect(problems).toEqual([]);
  });
});
