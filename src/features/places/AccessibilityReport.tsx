import { OverallBadge, StatusBadge } from '../../components/ui/Badge';
import { formatConfidence, formatDate } from '../../lib/format';
import { STATUS_META } from '../../lib/status';
import { STATUSES, type CriterionCatalog, type Place } from '../../types/api';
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
    <section aria-labelledby="report-title">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="report-title" className="text-lg font-bold">
          Relatório de acessibilidade
        </h3>
        <OverallBadge overall={summary.overall} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Resumo dos critérios">
        {STATUSES.map((status) => (
          <StatusBadge key={status} status={status} compact />
        ))}
      </div>

      <dl className="review-grid mt-4 text-sm">
        {counts.map(([key, status]) => (
          <div key={key} className="info-tile">
            <dt className="text-muted">{STATUS_META[status as keyof typeof STATUS_META].label}</dt>
            <dd className="text-lg font-bold">
              {String(summary[key])}
            </dd>
          </div>
        ))}
      </dl>
      {summary.incerto > 0 && (
        <p className="field-hint mt-2" role="note">
          Incerto é um estado calculado: “possui” e “não possui” estão próximos neste local.
        </p>
      )}

      <p className="mt-3 text-sm">
        <strong>Confiança das informações:</strong> {formatConfidence(summary.confidence)}
      </p>
      <p className="text-sm text-muted">
        Atualizado em {formatDate(summary.updatedAt)} · {place.contributionCount} contribuição(ões)
      </p>

      <div className="detail-section">
        <h3>Critérios avaliados</h3>
        {place.criteria.length === 0 ? (
          <p className="text-muted">Nenhum critério foi informado para este local.</p>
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
