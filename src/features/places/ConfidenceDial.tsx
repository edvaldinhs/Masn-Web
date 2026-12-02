import { useId } from 'react';
import { formatConfidence } from '../../lib/format';

const RADIUS = 30;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ConfidenceDial({
  value,
  label = 'Confiança das informações',
}: {
  value: number;
  label?: string;
}) {
  const titleId = useId();
  const clamped = Math.min(1, Math.max(0, value));
  const offset = CIRCUMFERENCE * (1 - clamped);

  return (
    <div className="confidence-dial" role="img" aria-labelledby={titleId}>
      <svg className="confidence-ring" viewBox="0 0 76 76" aria-hidden="true">
        <circle className="confidence-track" cx="38" cy="38" r={RADIUS} />
        <circle
          className="confidence-value"
          cx="38"
          cy="38"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="confidence-value-text" aria-hidden="true">
        {formatConfidence(clamped)}
      </span>
      <span id={titleId} className="sr-only">
        {label}: {formatConfidence(clamped)}
      </span>
    </div>
  );
}
