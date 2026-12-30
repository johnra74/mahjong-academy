import { useState } from 'react';
import { Link } from 'react-router';
import type { ScoreBreakdown } from '@/engine/rules/types';
import { ruleHref } from './ruleHref';

const fmt = (n: number) => n.toLocaleString('en-GB');

/**
 * A score worked out line by line (FR-041): points, then doubles, then the limit. In step mode
 * (lessons) one line is revealed at a time.
 */
export function ScoreBreakdownView({
  score,
  label = 'How this hand scores',
  stepped = false,
}: {
  score: ScoreBreakdown;
  label?: string;
  stepped?: boolean;
}) {
  if (score.unit === 'faan') return <FaanBreakdownView score={score} label={label} />;
  return <PointsBreakdownView score={score} label={label} stepped={stepped} />;
}

/**
 * A faan hand (Hong Kong, contracts/ui-hk.md): one line per pattern with its faan and a "Why?"
 * link, then the total, the limit when it applies, the minimum, and the base payment.
 */
function FaanBreakdownView({ score, label }: { score: ScoreBreakdown; label: string }) {
  const total = score.totalFaan ?? score.faan ?? 0;
  const faan = score.faan ?? 0;
  const isLimitHand = score.lines.some((l) => l.element.startsWith('limit:'));
  return (
    <section aria-label={label} className="space-y-2 rounded-lg bg-white p-3">
      <table className="w-full text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-left text-xs text-ink-700">
            <th scope="col" className="pr-3 font-semibold">
              Pattern
            </th>
            <th scope="col" className="pr-3 text-right font-semibold">
              Faan
            </th>
            <th scope="col" className="font-semibold">
              Rule
            </th>
          </tr>
        </thead>
        <tbody>
          {score.lines.map((l, i) => (
            <tr key={i}>
              <td className="py-1 pr-3">{l.label}</td>
              <td className="py-1 pr-3 text-right">{l.faan ?? 0}</td>
              <td className="py-1">
                <Link
                  to={ruleHref(l.ruleId)}
                  className="text-xs text-jade-700 underline"
                  aria-label={`Why? ${l.ruleId}`}
                >
                  Why?
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="space-y-1 text-sm">
        {isLimitHand && <p>A limit hand scores the limit, 10 faan, outright.</p>}
        {score.limitApplied && (
          <p>
            {total} faan in all: capped at {faan}, the limit.
          </p>
        )}
        <p className="text-base font-semibold">Total: {faan} faan</p>
        <p>
          {score.meetsMinimum
            ? 'Minimum 3 met: the hand may win.'
            : 'Below the minimum of 3 faan: the hand may not win.'}
        </p>
        <p>
          Base payment for {faan} faan: <strong>{fmt(score.finalScore)}</strong>
        </p>
      </div>
    </section>
  );
}

function PointsBreakdownView({
  score,
  label,
  stepped,
}: {
  score: ScoreBreakdown;
  label: string;
  stepped: boolean;
}) {
  const isLimit = score.lines.some((l) => l.element.startsWith('limit:'));
  const pointLines = score.lines.filter((l) => l.points !== undefined);
  const doubleLines = score.lines.filter((l) => l.doubles !== undefined);
  // Steps: each point line, the base total, each double, then the final score.
  const total = isLimit ? 1 : pointLines.length + doubleLines.length + 2;
  const [shown, setShown] = useState(stepped ? 1 : total);
  const visible = (i: number) => i < shown;
  const rule = (id: string) => (
    <Link to={ruleHref(id)} className="text-xs text-jade-700 underline">
      {id}
    </Link>
  );

  let step = 0;
  const rows = [];
  if (isLimit) {
    rows.push(
      <tr key="limit">
        <td className="py-1 pr-3">{score.lines[0]?.label}</td>
        <td className="py-1 pr-3 text-right font-semibold">{fmt(score.finalScore)}</td>
        <td className="py-1">{rule(score.lines[0]?.ruleId ?? '')}</td>
      </tr>,
    );
  } else {
    for (const l of pointLines) {
      if (visible(step++))
        rows.push(
          <tr key={`p${step}`}>
            <td className="py-1 pr-3">{l.label}</td>
            <td className="py-1 pr-3 text-right">{l.points}</td>
            <td className="py-1">{rule(l.ruleId)}</td>
          </tr>,
        );
    }
    if (visible(step++))
      rows.push(
        <tr key="base" className="border-t border-ink-700/30 font-semibold">
          <td className="py-1 pr-3">Base points</td>
          <td className="py-1 pr-3 text-right">{score.basePoints}</td>
          <td />
        </tr>,
      );
    for (const l of doubleLines) {
      if (visible(step++))
        rows.push(
          <tr key={`d${step}`}>
            <td className="py-1 pr-3">Double: {l.label}</td>
            <td className="py-1 pr-3 text-right">×{2 ** (l.doubles ?? 0)}</td>
            <td className="py-1">{rule(l.ruleId)}</td>
          </tr>,
        );
    }
  }
  const done = shown >= total;

  return (
    <section aria-label={label} className="space-y-2 rounded-lg bg-white p-3">
      <table className="w-full text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-left text-xs text-ink-700">
            <th scope="col" className="pr-3 font-semibold">
              Element
            </th>
            <th scope="col" className="pr-3 text-right font-semibold">
              Points or double
            </th>
            <th scope="col" className="font-semibold">
              Rule
            </th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
      {done && (
        <div className="space-y-1 text-sm">
          {!isLimit && (
            <p>
              {score.basePoints} × 2<sup>{score.totalDoubles}</sup> = {fmt(score.rawScore)}
              {score.limitApplied && ': over the limit, so the score is capped at 1,000.'}
            </p>
          )}
          {isLimit && <p>A limit hand scores the limit outright.</p>}
          <p className="text-base font-semibold">Score: {fmt(score.finalScore)}</p>
        </div>
      )}
      {stepped && (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={done}
            onClick={() => setShown((n) => n + 1)}
            className="rounded-md bg-jade-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Next line
          </button>
          <button
            type="button"
            disabled={shown <= 1}
            onClick={() => setShown(1)}
            className="rounded-md border border-jade-600 px-3 py-1.5 text-sm font-semibold text-jade-800 disabled:opacity-50"
          >
            Start again
          </button>
        </div>
      )}
    </section>
  );
}
