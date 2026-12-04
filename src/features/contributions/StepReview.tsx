import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { TextAreaField } from '../../components/ui/Field';
import { getCriteriaIcon } from '../../lib/icons';
import { formatAddress } from '../../lib/format';
import { CATEGORY_LABELS } from '../../types/api';
import { useFormContext } from 'react-hook-form';
import { useCriteriaCatalog } from '../places/usePlaces';
import type { WizardFormValues } from './contributionSchema';

export function StepReview({ submitting }: { submitting: boolean }) {
  const { register, watch } = useFormContext<WizardFormValues>();
  const values = watch();
  const catalog = useCriteriaCatalog();

  return (
    <section className="step-panel" aria-labelledby="step-review-title">
      <div>
        <h2 id="step-review-title" className="step-title">
          4. Revise e envie
        </h2>
        <p className="step-lead">A contribuição passa por revisão antes de aparecer no mapa.</p>
      </div>

      <div className="review-grid">
        <div className="review-item">
          <span className="review-label">Nome</span>
          <span className="review-value">{values.name || '—'}</span>
        </div>
        <div className="review-item">
          <span className="review-label">Categoria</span>
          <span className="review-value">{CATEGORY_LABELS[values.category]}</span>
        </div>
        <div className="review-item">
          <span className="review-label">Ponto</span>
          <span className="review-value metric">
            {Number(values.lat).toFixed(5)}, {Number(values.lng).toFixed(5)}
          </span>
        </div>
        <div className="review-item">
          <span className="review-label">Endereço</span>
          <span className="review-value">
            {formatAddress({
              city: values.city,
              state: values.state,
              street: values.street,
              number: values.number,
              neighborhood: values.neighborhood,
              complement: values.complement,
              postalCode: values.postalCode,
            })}
          </span>
        </div>
      </div>

      <div className="detail-section">
        <h3 className="detail-section-title">Critérios</h3>
        <ul className="criterion-review-list">
          {values.criteria.map((criterion) => {
            const CriterionIcon = getCriteriaIcon(criterion.key);
            return (
              <li key={criterion.key} className="criterion-review-item">
                <span className="criterion-review-label">
                  <CriterionIcon className="criterion-icon" size={16} aria-hidden="true" />
                  <span>
                    {catalog.find((item) => item.key === criterion.key)?.label ?? criterion.key}
                  </span>
                </span>
                <StatusBadge status={criterion.status} compact />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="field-group">
        <TextAreaField label="Observação geral (opcional)" rows={3} {...register('note')} />
      </div>

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Enviando…' : 'Enviar contribuição'}
      </Button>
    </section>
  );
}
