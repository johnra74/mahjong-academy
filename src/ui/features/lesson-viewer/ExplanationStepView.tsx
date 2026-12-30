import type { ExplanationStep, TableDemoState } from '@/learning/content/types';
import { DemoStateView } from '@/ui/components/DemoStateView';
import type { ReactNode } from 'react';
import { MarkupText } from './MarkupText';

export function ExplanationStepView({
  step,
  renderTable,
}: {
  step: ExplanationStep;
  renderTable?: (t: TableDemoState) => ReactNode;
}) {
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed text-ink-900">
        <MarkupText text={step.text} />
      </p>
      {step.visual && (
        <figure className="rounded-xl bg-ivory-100 p-4">
          <DemoStateView state={step.visual} {...(renderTable ? { renderTable } : {})} />
          {step.visual.caption && (
            <figcaption className="mt-3 text-center text-ink-700">
              <MarkupText text={step.visual.caption} />
            </figcaption>
          )}
        </figure>
      )}
    </div>
  );
}
