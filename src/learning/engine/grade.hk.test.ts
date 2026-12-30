import { describe, expect, it } from 'vitest';
import { renderExplanation } from '@/coach/templates/en';
import { HK_RULES } from '@/engine/rules/ruleIds';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { lesson as l6 } from '../content/hk-hong-kong/l6-dealer-and-claims';
import { payQ } from '../content/hk-hong-kong/shared';
import type { ComputeScoreExercise } from '../content/types';
import { answerKey } from './answerKey';
import { grade } from './grade';
import { settleLessonHand, stepsFor } from './grade.score';
import './graders';
import { t } from '../content/helpers';

const k = (id: string) => t(id)[0]!;

const text = (r: ReturnType<typeof grade>) => r.feedback.map(renderExplanation).join(' ');
const PLAIN = {
  hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
  win: 'd8',
  seat: 'south',
} as const;
const all = (spec: Parameters<typeof payQ>[1]) => {
  const q = payQ('x', spec, { faan: 0 }, ['h']) as ComputeScoreExercise;
  const { ask: _, ...rest } = q;
  return rest as ComputeScoreExercise;
};

describe('computeScore under Hong Kong rules (T048)', () => {
  const item = all(PLAIN);

  it('asks for faan, base payment and the shooter’s payment by default', () => {
    expect(stepsFor(hongKong)).toEqual(['faan', 'finalScore', 'shooterPays']);
    expect(answerKey(item, hongKong)).toEqual({ faan: 3, finalScore: 8, shooterPays: 16 });
  });

  it('accepts the right numbers and lists the faan', () => {
    const r = grade(
      item,
      { kind: 'computeScore', faan: 3, finalScore: 8, shooterPays: 16 },
      hongKong,
    );
    expect(r.correct).toBe(true);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.FAAN_COUNTING);
  });

  it('stops at a wrong faan count and adds the patterns up', () => {
    const r = grade(item, { kind: 'computeScore', faan: 2 }, hongKong);
    expect(r.correct).toBe(false);
    expect(text(r)).toMatch(/Add up the faan: .*1/);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.FAAN_COUNTING);
  });

  it('explains a wrong base payment from the table', () => {
    const r = grade(item, { kind: 'computeScore', faan: 3, finalScore: 16 }, hongKong);
    expect(text(r)).toMatch(/base payment/);
    expect(text(r)).toMatch(/3 faan pays a base of 8 on the payment table/);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.FAAN_TABLE);
  });

  it('explains what the shooter pays, after a discard and after a self-draw', () => {
    const r = grade(
      item,
      { kind: 'computeScore', faan: 3, finalScore: 8, shooterPays: 8 },
      hongKong,
    );
    expect(text(r)).toMatch(/gave up the winning tile pays double the base: 2 × 8/);
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.PAY_DISCARD);
    const self = all({
      ...PLAIN,
      hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
      exposed: ['Rd Rd Rd'],
      by: 'selfDraw',
    });
    const s = grade(
      self,
      { kind: 'computeScore', faan: 3, finalScore: 8, shooterPays: 8 },
      hongKong,
    );
    expect(text(s)).toMatch(/every player pays double the base: 2 × 8/);
    expect(s.feedback[0]?.ruleId).toBe(HK_RULES.PAY_SELF_DRAW);
  });

  it('cites the robbed-Kong payment rule', () => {
    const robbed = all({ ...PLAIN, by: 'robbingKong' });
    const r = grade(robbed, { kind: 'computeScore', faan: 0 }, hongKong);
    expect(r.correct).toBe(false);
    const key = answerKey(robbed, hongKong) as Record<string, number>;
    const w = grade(robbed, { kind: 'computeScore', ...key, shooterPays: 1 }, hongKong);
    expect(w.feedback[0]?.ruleId).toBe(HK_RULES.PAY_ROBBING_KONG);
  });

  it('explains a limit hand and a capped total', () => {
    const orphans = all({
      hand: 'c1 c9 b1 b9 d1 d9 E S W N Rd Gd Wd Rd',
      win: 'Rd',
      by: 'selfDraw',
      seat: 'south',
    });
    expect(text(grade(orphans, { kind: 'computeScore', faan: 13 }, hongKong))).toMatch(
      /a limit hand is worth the limit, 10 faan/,
    );
    const capped = all({
      hand: 'Rd Rd Rd Gd Gd Gd Wd Wd Wd b2 b2 b3 b4 b5',
      win: 'b5',
      by: 'selfDraw',
      seat: 'south',
      bonus: ['flower-orchid'],
    });
    expect(text(grade(capped, { kind: 'computeScore', faan: 14 }, hongKong))).toMatch(
      /That is 14, over the limit, so it counts as 10/,
    );
  });

  it('settles a discard win with the shooter paying double', () => {
    const s = settleLessonHand(item, {}, hongKong);
    expect(s.payments.find((p) => p.from === 'east')?.amount).toBe(16);
    expect(s.payments.filter((p) => p.amount === 8)).toHaveLength(2);
  });
});

describe('chooseDiscard under Hong Kong rules (T048)', () => {
  const item = l6.exercise;

  it('accepts a discard that keeps a way to 3 faan', () => {
    const r = grade(item, { kind: 'chooseDiscard', tile: k('bam-2') }, hongKong);
    expect(r.correct).toBe(true);
    expect(r.feedback[0]?.templateId).toBe('discard.faanKeeps');
    expect(r.feedback[0]?.ruleId).toBe(HK_RULES.WIN_MINIMUM_FAAN);
  });

  it('rejects a discard that leaves no way to 3 faan', () => {
    const r = grade(item, { kind: 'chooseDiscard', tile: k('wind-south') }, hongKong);
    expect(r.correct).toBe(false);
    expect(r.feedback[0]?.templateId).toBe('discard.faanLoses');
    expect(text(r)).toMatch(/3/);
  });

  it('rejects a discard that keeps 3 faan but is worse than the best, naming the better tiles', () => {
    const r = grade(item, { kind: 'chooseDiscard', tile: k('dot-6') }, hongKong);
    expect(r.correct).toBe(false);
    expect(r.feedback[0]?.templateId).toBe('discard.faanWorse');
  });

  it('refuses a tile that is not in the hand', () => {
    expect(() => grade(item, { kind: 'chooseDiscard', tile: k('char-9') }, hongKong)).toThrow(
      /not in the hand/,
    );
  });
});
