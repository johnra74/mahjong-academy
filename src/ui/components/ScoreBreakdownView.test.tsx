import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { kindId } from '@/domain/tiles';
import { scoreLessonHand } from '@/learning/engine/grade.score';
import { CAPPED_HAND, DRAGON_HAND } from '@/learning/content/m8-scoring/l1-how-scoring-works';
import { ScoreBreakdownView } from './ScoreBreakdownView';
import { ScoreDemo } from './ScoreDemo';
import { SettlementView } from './SettlementView';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { scoreHkExample } from '@/engine/rulesets/hong-kong/fixtureHand';
import { HK_EXAMPLES } from '@/engine/rulesets/hong-kong/fixtures/worked-examples';

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('ScoreBreakdownView (T145)', () => {
  it('shows every line with its rule, the working and the score', () => {
    wrap(<ScoreBreakdownView score={scoreLessonHand(DRAGON_HAND)} />);
    expect(screen.getByRole('cell', { name: 'Going out (Mah Jong)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'CC-DOUBLE-DRAGON' })).toHaveAttribute(
      'href',
      '/rules/chinese-classical#CC-DOUBLE-DRAGON',
    );
    expect(screen.getByText(/24 × 2/)).toBeInTheDocument();
    expect(screen.getByText('Score: 48')).toBeInTheDocument();
  });

  it('reveals one line at a time in step mode', () => {
    wrap(<ScoreBreakdownView score={scoreLessonHand(DRAGON_HAND)} stepped />);
    expect(screen.queryByText('Score: 48')).toBeNull();
    const next = screen.getByRole('button', { name: 'Next line' });
    while (!(next as HTMLButtonElement).disabled) fireEvent.click(next);
    expect(screen.getByText('Score: 48')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.queryByText('Score: 48')).toBeNull();
  });

  it('explains the cap and limit hands', () => {
    wrap(<ScoreBreakdownView score={scoreLessonHand(CAPPED_HAND)} />);
    expect(screen.getByText(/over the limit, so the score is capped at 1,000/)).toBeInTheDocument();
    const orphans = scoreLessonHand({
      ...DRAGON_HAND,
      hand: 'char-1 char-9 bam-1 bam-9 dot-1 dot-9 wind-east wind-south wind-west wind-north dragon-red dragon-green dragon-white dragon-red'
        .split(' ')
        .map(kindId),
      exposed: [],
      winningTile: kindId('dragon-red'),
    });
    wrap(<ScoreBreakdownView score={orphans} label="Orphans" />);
    expect(screen.getByText('A limit hand scores the limit outright.')).toBeInTheDocument();
  });
});

describe('SettlementView and ScoreDemo (T145)', () => {
  it('lists payments, marks the dealer and shows each change', () => {
    wrap(<ScoreDemo scored={DRAGON_HAND} losers={{ east: 8, west: 4, north: 0 }} />);
    const s = screen.getByRole('region', { name: 'Settlement' });
    expect(s).toHaveTextContent('East pays South 96 (doubled: the dealer is involved)');
    expect(s).toHaveTextContent('North pays West 4');
    expect(s).toHaveTextContent('East (dealer)');
  });

  it('accepts custom seat names', () => {
    wrap(
      <SettlementView
        settlement={{
          payments: [{ from: 'west', to: 'south', amount: 30 }],
          deltas: { east: 0, south: 30, west: -30, north: 0 },
        }}
        dealer="east"
        names={{ east: 'A', south: 'You', west: 'C', north: 'D' }}
      />,
    );
    expect(screen.getByText(/C pays You/)).toBeInTheDocument();
    expect(screen.getByText('+30')).toBeInTheDocument();
  });
});

describe('faan scores (T045, contracts/ui-hk.md)', () => {
  const scored = (id: string) => {
    const ex = HK_EXAMPLES.find((e) => e.id === id);
    if (!ex) throw new Error(id);
    const { score } = scoreHkExample(ex);
    const settlement = hongKong.settle(
      {
        winner: ex.seatWind,
        dealer: 'east',
        winBy: ex.winBy,
        ...(ex.from ? { from: ex.from } : {}),
        loserScores: {},
      },
      score,
    );
    return { ex, score, settlement };
  };

  it('lists each pattern with its faan and a Why? link, then the total and the minimum', () => {
    const { score } = scored('HK-EX-04');
    wrap(<ScoreBreakdownView score={score} />);
    const first = score.lines[0];
    expect(first).toBeDefined();
    expect(screen.getAllByRole('cell', { name: first?.label ?? '' })[0]).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `Why? ${first?.ruleId ?? ''}` })).toHaveAttribute(
      'href',
      `/rules/hong-kong#${first?.ruleId ?? ''}`,
    );
    expect(screen.getByText(`Total: ${score.faan ?? 0} faan`)).toBeInTheDocument();
    expect(screen.getByText('Minimum 3 met: the hand may win.')).toBeInTheDocument();
    expect(screen.queryByText(/Base points/)).toBeNull();
  });

  it('says when the total is capped at 10', () => {
    const { score } = scored('HK-EX-11');
    wrap(<ScoreBreakdownView score={score} />);
    expect(screen.getByText(/faan in all: capped at 10, the limit\./)).toBeInTheDocument();
    expect(screen.getByText('Total: 10 faan')).toBeInTheDocument();
  });

  it('says when a complete hand is below the minimum', () => {
    wrap(<ScoreBreakdownView score={scored('HK-EX-02').score} />);
    expect(screen.getByText(/Below the minimum of 3 faan/)).toBeInTheDocument();
  });

  it('gives the reason for each half-shooter payment, with no dealer doubling', () => {
    const { ex, settlement } = scored('HK-EX-01');
    if (!settlement || !ex.from) throw new Error('HK-EX-01 is a discard win');
    wrap(
      <SettlementView
        settlement={settlement}
        dealer="east"
        unit="faan"
        win={{ by: ex.winBy, from: ex.from }}
      />,
    );
    const s = screen.getByRole('region', { name: 'Settlement' });
    expect(s).toHaveTextContent('(discarded the winning tile: pays double)');
    expect(s).toHaveTextContent('(pays the base)');
    expect(s).not.toHaveTextContent('dealer is involved');
    expect(s).toHaveTextContent(/Half-shooter payment/);
  });

  it('explains a self-drawn settlement', () => {
    const { ex, settlement } = scored('HK-EX-03');
    if (!settlement) throw new Error('HK-EX-03 wins');
    wrap(
      <SettlementView settlement={settlement} dealer="east" unit="faan" win={{ by: ex.winBy }} />,
    );
    expect(screen.getAllByText(/self-drawn win: everyone pays double/)).toHaveLength(3);
  });
});
