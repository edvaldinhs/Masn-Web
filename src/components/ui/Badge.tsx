import { OVERALL_META, STATUS_META } from '../../lib/status';
import type { DisplayStatus, Overall } from '../../types/api';

export function StatusBadge({
  status,
  compact = false,
}: {
  status: DisplayStatus;
  compact?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span className={`badge ${meta.className}`}>
      <span className={`status-shape shape-${meta.shape}`} aria-hidden="true">
        {meta.symbol}
      </span>
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

export function OverallBadge({ overall }: { overall: Overall }) {
  const meta = OVERALL_META[overall];
  return (
    <span className={`badge badge-lg ${meta.className}`}>
      <span aria-hidden="true">◆</span>
      <span>{meta.label}</span>
    </span>
  );
}
