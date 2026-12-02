import { OverallBadge, StatusBadge } from '../../components/ui/Badge';
import { formatDate } from '../../lib/format';
import { STATUS_META } from '../../lib/status';
import { STATUSES, type CriterionCatalog, type Place } from '../../types/api';
import { ConfidenceDial } from './ConfidenceDial';
import { CriterionRow } from './CriterionRow';

interface AccessibilityReportProps {
  place: Place;
  catalog: CriterionCatalog[];
}

export function AccessibilityReport({ place, catalog }: AccessibilityReportProps) {
  const { summary } = place;
  const counts: Array<[keyof typeof summary, string]> = [
    ['possui', 'possui'],
    ['naoPossui', 'nao_possui'],
    ['naoConfirmado', 'nao_confirmado'],
    ['incerto', 'incerto'],
  ];

  return (
    <section className="report" aria-labelledby="report-title">
      <div className="report-head" data-stagger>
        <div>
          <h3 id="report-title" className="report-title">
            Relatório
          </h3>
          <p className="report-meta">
            Atualizado em {formatDate(summary.updatedAt)} · {place.contributionCount}{' '}
            contribuição(ões)
          </p>
        </div>
        <OverallBadge overall={summary.overall} />
      </div>

      <div className="report-summary">
        <ConfidenceDial value={summary.confidence} />
        <div>
          <div className="report-badges" aria-label="Resumo dos critérios">
            {STATUSES.map((status) => (
              <StatusBadge key={status} status={status} compact />
            ))}
          </div>
          <dl className="report-counts">
            {counts.map(([key, status]) => (
              <div key={key} className="report-count">
                <dt className="report-count-label">
                  {STATUS_META[status as keyof typeof STATUS_META].label}
                </dt>
                <dd className="report-count-value">{String(summary[key])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {summary.incerto > 0 && (
        <p className="report-note" role="note">
          “Incerto” é calculado quando “possui” e “não possui” estão próximos neste local.
        </p>
      )}

      <div className="detail-section">
        <h3 className="detail-section-title">Critérios avaliados</h3>
        {place.criteria.length === 0 ? (
          <p className="detail-empty">Nenhum critério foi informado para este local.</p>
        ) : (
          place.criteria.map((criterion) => (
            <CriterionRow
              key={criterion.key}
              criterion={criterion}
              catalog={catalog.find((item) => item.key === criterion.key)}
            />
          ))
        )}
      </div>
    </section>
  );
}
