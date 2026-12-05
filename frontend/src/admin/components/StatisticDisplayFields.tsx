import { useState } from 'react';
import { slugFromTitle, type StatisticInput } from '@longwing/shared';
export function StatisticDisplayFields({
  input,
  onChange,
  disabled,
  published,
}: {
  input: StatisticInput;
  onChange: (value: StatisticInput) => void;
  disabled: boolean;
  published: boolean;
}) {
  const [figure, setFigure] = useState(() =>
    input.value ? `${input.value}${input.unit.startsWith('%') ? '' : ' '}${input.unit}` : '',
  );
  return (
    <div className="space-y-6">
      <label className="field-label">
        Figure
        <input
          className="form-control"
          value={figure}
          disabled={disabled}
          required
          maxLength={54}
          placeholder="589.39 Tonnes or 665% Growth"
          onChange={(event) => {
            const text = event.target.value;
            setFigure(text);
            const match = /^(-?\d+(?:\.\d+)?)\s*([^\d\s.+-].*)$/.exec(text.trim());
            event.target.setCustomValidity(
              match ? '' : 'Enter a number followed by a unit or label, such as 589.39 Tonnes.',
            );
            onChange({
              ...input,
              value: match?.[1] ?? text,
              unit: match?.[2]?.trim() ?? '',
              decimalPlaces: Math.min(4, (match?.[1]?.split('.')[1] ?? '').length),
            });
          }}
        />
        <span className="mt-2 text-xs font-normal text-muted">
          Enter the complete display figure, including its unit. The numeric value stays separate in
          storage.
        </span>
      </label>
      <label className="field-label">
        Description
        <textarea
          className="form-control"
          rows={3}
          required
          minLength={3}
          maxLength={400}
          placeholder="Documented cargo volume between 2023 and 2025."
          value={input.qualifier}
          disabled={disabled}
          onChange={(event) => {
            const qualifier = event.target.value,
              label = qualifier.slice(0, 120);
            onChange({
              ...input,
              qualifier,
              label,
              ...(!published ? { slug: slugFromTitle(label) } : {}),
            });
          }}
        />
      </label>
      <div className="rounded-lg border border-line bg-soft p-5">
        <p className="eyebrow">DISPLAY PREVIEW</p>
        <p className="mt-3 text-xl font-semibold text-brand">{figure || '589.39 Tonnes'}</p>
        <p className="mt-2 text-muted">{input.qualifier || 'Your description appears here.'}</p>
      </div>
    </div>
  );
}
