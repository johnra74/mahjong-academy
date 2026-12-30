import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ALL_RULE_IDS, HK_RULES } from '@/engine/rules/ruleIds';
import chineseClassical from '../../../../docs/rules/chinese-classical.md?raw';
import hongKong from '../../../../docs/rules/hong-kong.md?raw';
import { Route, Routes } from 'react-router';
import { lesson as m1l1 } from '@/learning/content/m1-introduction/l1-what-is-mahjong';
import { HelpPanel } from '@/ui/features/lesson-viewer/HelpPanel';
import { ComparisonPage } from './ComparisonPage';
import { RulesChooserPage } from './RulesChooserPage';
import { RulesPage, splitVariantAside } from './RulesPage';
import { renderRules } from './renderRules';

describe('RulesPage', () => {
  it('gives every rule id an anchor element', () => {
    const { container } = render(
      <MemoryRouter>
        <RulesPage markdown={chineseClassical} />
      </MemoryRouter>,
    );
    for (const id of ALL_RULE_IDS) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: /Rules Reference/ })).toBeInTheDocument();
  });

  it('renders the Hong Kong reference with an anchor for every HK- rule (T046)', () => {
    const { container } = render(
      <MemoryRouter>
        <RulesPage markdown={hongKong} />
      </MemoryRouter>,
    );
    for (const id of Object.values(HK_RULES))
      expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: /Hong Kong/ })).toBeInTheDocument();
  });

  it('renders lists, tables and emphasis', () => {
    const md =
      '## Title {#X-1}\n\nSome **bold** and *em* text.\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |\n';
    const { container } = render(<div>{renderRules(md)}</div>);
    expect(container.querySelector('h2#X-1')).not.toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelector('em')?.textContent).toBe('em');
    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(container.querySelectorAll('td')).toHaveLength(2);
    expect(container.querySelector('th')?.textContent).toBe('a');
  });
});

describe('RulesPage navigation and variant aside (T155)', () => {
  it('has a table of contents linking to every section, including scoring, settlement and rotation', () => {
    const { container } = render(
      <MemoryRouter>
        <RulesPage markdown={chineseClassical} />
      </MemoryRouter>,
    );
    const toc = screen.getByRole('navigation', { name: 'Contents' });
    const links = [...toc.querySelectorAll('a')];
    expect(links.map((a) => a.textContent)).toEqual(
      expect.arrayContaining([
        'Tiles',
        'Scoring, settlement and rotation',
        'Settlement',
        'Rotation',
        'Worked examples',
      ]),
    );
    for (const a of links) {
      const id = decodeURIComponent((a.getAttribute('href') ?? '').slice(1));
      expect(container.querySelector(`[id="${id}"]`), id).not.toBeNull();
    }
    for (const id of ['CC-SCORE-CALCULATION', 'CC-SETTLE-WINNER', 'CC-ROTATION', 'CC-EX-01'])
      expect(container.querySelector(`#${id}`), id).not.toBeNull();
  });

  it('sets the other variants apart in a labelled aside', () => {
    render(
      <MemoryRouter>
        <RulesPage markdown={chineseClassical} />
      </MemoryRouter>,
    );
    const aside = screen.getByRole('complementary', { name: /other Mahjong variants/ });
    expect(aside).toHaveTextContent(/Hong Kong Mahjong/);
    expect(aside).toHaveTextContent(/this variant and the others/);
    // T074: Hong Kong is offered now, with links to its reference and the comparison.
    expect(aside.querySelector('a[href="/rules/hong-kong"]')).not.toBeNull();
    expect(aside.querySelector('a[href="/rules/compare"]')).not.toBeNull();
    expect(aside).toHaveTextContent(/None of the Riichi or American rules are used/);
    expect(aside).not.toHaveTextContent(/Scoring/);
  });

  it('splits documents without the variant section unchanged', () => {
    expect(splitVariantAside('# A\n\ntext')).toEqual(['# A\n\ntext', '', '']);
    expect(splitVariantAside('# A\n\n## About this variant\n\nx')[1]).toBe(
      '## About this variant\n\nx',
    );
  });
});

describe('the rules chooser and the comparison (T071, T072, T073)', () => {
  // jsdom has no scrolling; the page scrolls to the section named by the hash.
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  const at = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/rules" element={<RulesChooserPage />} />
          <Route
            path="/rules/chinese-classical"
            element={<RulesPage markdown={chineseClassical} />}
          />
          <Route path="/rules/hong-kong" element={<RulesPage markdown={hongKong} />} />
          <Route path="/rules/compare" element={<ComparisonPage />} />
        </Routes>
      </MemoryRouter>,
    );

  it('links to both references and the comparison', () => {
    at('/rules');
    expect(screen.getByRole('heading', { level: 1, name: 'Rules' })).toBeInTheDocument();
    for (const [name, href] of [
      ['Chinese Classical Rules Reference', '/rules/chinese-classical'],
      ['Hong Kong Rules Reference', '/rules/hong-kong'],
      ['What differs', '/rules/compare'],
    ] as const)
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
  });

  it('sends an old /rules#CC-… link to the Chinese Classical section, and #HK-… to Hong Kong', () => {
    const { container, unmount } = at('/rules#CC-LIMIT');
    expect(screen.getByRole('heading', { level: 1, name: /Rules Reference/ })).toBeInTheDocument();
    expect(container.querySelector('#CC-LIMIT')).not.toBeNull();
    unmount();
    const hk = at('/rules#HK-LIMIT');
    expect(hk.container.querySelector('#HK-LIMIT')).not.toBeNull();
  });

  it('links every rule id the comparison cites to its own reference', () => {
    const { container } = at('/rules/compare');
    expect(screen.getByRole('heading', { level: 1, name: /what differs/i })).toBeInTheDocument();
    expect(container.querySelector('a[href="/rules/chinese-classical#CC-LIMIT"]')).not.toBeNull();
    expect(container.querySelector('a[href="/rules/hong-kong#HK-LIMIT"]')).not.toBeNull();
    expect(container.querySelectorAll('a[href^="/rules/"]').length).toBeGreaterThan(40);
  });
});

describe('the M1 L1 side note (T074)', () => {
  it('says Hong Kong is offered and links to its reference and the comparison', () => {
    render(
      <MemoryRouter>
        <HelpPanel asides={m1l1.asides ?? []} />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/offered as a separate module once you finish Modules 1–6/),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Hong Kong Rules Reference' })).toHaveAttribute(
      'href',
      '/rules/hong-kong',
    );
    expect(
      screen.getByRole('link', { name: 'What differs from Chinese Classical' }),
    ).toHaveAttribute('href', '/rules/compare');
  });
});
