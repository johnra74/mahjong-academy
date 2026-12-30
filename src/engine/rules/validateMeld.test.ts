import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { validateMeld } from './validateMeld';

const k = (...ids: string[]) => ids.map(kindId);
const ruleOf = (r: ReturnType<typeof validateMeld>) => (r.ok ? null : r.violation.ruleId);

describe('validateMeld (contract R-2)', () => {
  it('accepts each set type', () => {
    expect(validateMeld(k('dot-5', 'dot-5'), 'pair')).toEqual({
      ok: true,
      value: { type: 'pair' },
    });
    expect(validateMeld(k('wind-east', 'wind-east', 'wind-east'), 'pung')).toEqual({
      ok: true,
      value: { type: 'pung' },
    });
    expect(validateMeld(k('dragon-red', 'dragon-red', 'dragon-red', 'dragon-red'), 'kong')).toEqual(
      { ok: true, value: { type: 'kong' } },
    );
    expect(validateMeld(k('bam-6', 'bam-4', 'bam-5'), 'chow')).toEqual({
      ok: true,
      value: { type: 'chow' },
    });
  });

  it('works with physical tile ids too', () => {
    expect(validateMeld(['dot-1#0', 'dot-1#1'] as never)).toEqual({
      ok: true,
      value: { type: 'pair' },
    });
  });

  it('rejects wrap-around Chows', () => {
    expect(ruleOf(validateMeld(k('dot-8', 'dot-9', 'dot-1'), 'chow'))).toBe('CC-MELD-CHOW-NO-WRAP');
    expect(ruleOf(validateMeld(k('dot-9', 'dot-1', 'dot-2')))).toBe('CC-MELD-CHOW-NO-WRAP');
  });

  it('rejects honor Chows', () => {
    expect(ruleOf(validateMeld(k('wind-east', 'wind-south', 'wind-west'), 'chow'))).toBe(
      'CC-MELD-CHOW-SUITS-ONLY',
    );
    expect(ruleOf(validateMeld(k('wind-east', 'wind-south', 'wind-west')))).toBe(
      'CC-MELD-CHOW-SUITS-ONLY',
    );
  });

  it('rejects mixed-suit and non-consecutive Chows', () => {
    expect(ruleOf(validateMeld(k('dot-4', 'bam-5', 'dot-6'), 'chow'))).toBe('CC-MELD-CHOW');
    expect(ruleOf(validateMeld(k('dot-4', 'dot-5', 'dot-7'), 'chow'))).toBe('CC-MELD-CHOW');
    expect(ruleOf(validateMeld(k('dot-5', 'dot-5', 'dot-6')))).toBe('CC-MELD-CHOW');
  });

  it('rejects any set with a bonus tile', () => {
    expect(ruleOf(validateMeld(k('flower-plum', 'flower-plum')))).toBe('CC-MELD-NO-BONUS');
    expect(ruleOf(validateMeld(k('dot-1', 'dot-2', 'season-spring'), 'chow'))).toBe(
      'CC-MELD-NO-BONUS',
    );
  });

  it('rejects non-identical Pungs, Kongs and pairs', () => {
    expect(ruleOf(validateMeld(k('dot-5', 'dot-5', 'dot-6'), 'pung'))).toBe('CC-MELD-SAME-KIND');
    expect(ruleOf(validateMeld(k('dot-5', 'bam-5'), 'pair'))).toBe('CC-MELD-SAME-KIND');
    expect(ruleOf(validateMeld(k('dot-5', 'bam-5')))).toBe('CC-MELD-SAME-KIND');
    expect(ruleOf(validateMeld(k('dot-5', 'dot-5', 'dot-5', 'dot-6')))).toBe('CC-MELD-SAME-KIND');
  });

  it('rejects the wrong number of tiles', () => {
    expect(ruleOf(validateMeld(k('dot-5', 'dot-5', 'dot-5'), 'pair'))).toBe('CC-MELD-SIZE');
    expect(ruleOf(validateMeld(k('dot-5')))).toBe('CC-MELD-SIZE');
    expect(ruleOf(validateMeld(k('dot-1', 'dot-2', 'dot-3', 'dot-4', 'dot-5')))).toBe(
      'CC-MELD-SIZE',
    );
  });

  it('returns the matching type when none is given', () => {
    expect(validateMeld(k('char-1', 'char-2', 'char-3'))).toEqual({
      ok: true,
      value: { type: 'chow' },
    });
    expect(validateMeld(k('char-1', 'char-1', 'char-1'))).toEqual({
      ok: true,
      value: { type: 'pung' },
    });
    expect(validateMeld(k('char-1', 'char-1', 'char-1', 'char-1'))).toEqual({
      ok: true,
      value: { type: 'kong' },
    });
  });
});
