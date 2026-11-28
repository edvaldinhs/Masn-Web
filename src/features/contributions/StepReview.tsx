import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { TextAreaField } from '../../components/ui/Field';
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
    <section aria-labelledby="step-review-title">
      <h2 id="step-review-title" className="text-xl font-bold">
        4. Revise e envie
      </h2>
      <p className="field-hint mt-1">Confira antes de enviar. A contribuição passa por revisão.</p>

      <div className="review-grid mt-4">
        <div className="info-tile">
          <strong>Nome</strong>
          <p>{values.name || '—'}</p>
        </div>
        <div className="info-tile">
          <strong>Categoria</strong>
          <p>{CATEGORY_LABELS[values.category]}</p>
        </div>
        <div className="info-tile">
          <strong>Ponto</strong>
          <p>
            {Number(values.lat).toFixed(5)}, {Number(values.lng).toFixed(5)}
          </p>
        </div>
        <div className="info-tile">
          <strong>Endereço</strong>
          <p>{formatAddress({ city: values.city, state: values.state, street: values.street, number: values.number, neighborhood: values.neighborhood, complement: values.complement, postalCode: values.postalCode })}</p>
        </div>
      </div>

      <div className="detail-section">
        <h3>Critérios</h3>
        <ul className="mt-2 space-y-2">
          {values.criteria.map((criterion) => (
            <li key={criterion.key} className="flex flex-wrap items-center justify-between gap-2">
              <span>{catalog.find((item) => item.key === criterion.key)?.label ?? criterion.key}</span>
              <StatusBadge status={criterion.status} compact />
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <TextAreaField
          label="Observação geral (opcional)"
          rows={3}
          {...register('note')}
        />
      </div>

      <Button type="submit" fullWidth disabled={submitting} className="mt-2">
        {submitting ? 'Enviando…' : 'Enviar contribuição'}
      </Button>
    </section>
  );
}
