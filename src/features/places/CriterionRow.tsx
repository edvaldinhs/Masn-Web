import { StatusBadge } from '../../components/ui/Badge';
import { formatShortDate } from '../../lib/format';
import type { Criterion, CriterionCatalog } from '../../types/api';

interface CriterionRowProps {
  criterion: Criterion;
  catalog?: CriterionCatalog;
}

export function CriterionRow({ criterion, catalog }: CriterionRowProps) {
  return (
    <div className="criterion-row">
      <div>
        <p className="criterion-label">{catalog?.label ?? criterion.key}</p>
        {catalog?.description && <p className="text-sm text-muted">{catalog.description}</p>}
        <p className="text-xs text-muted">Atualizado em {formatShortDate(criterion.updatedAt)}</p>
      </div>
      <StatusBadge status={criterion.status} />
    </div>
  );
}
