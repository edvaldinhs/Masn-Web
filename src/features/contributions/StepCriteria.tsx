import { ErrorMessage } from '../../components/ui/Feedback';
import { TextField } from '../../components/ui/Field';
import { STATUS_META } from '../../lib/status';
import { CONTRIBUTION_STATUSES } from '../../types/api';
import { useFormContext } from 'react-hook-form';
import { useCriteriaCatalog } from '../places/usePlaces';
import type { WizardFormValues } from './contributionSchema';
import { useEvidenceUpload } from './useEvidenceUpload';

export function StepCriteria() {
  const { register, watch, setValue, formState } = useFormContext<WizardFormValues>();
  const catalog = useCriteriaCatalog();
  const criteria = watch('criteria');
  const { uploading, error, upload } = useEvidenceUpload((index, key) => {
    setValue(`criteria.${index}.evidenceKey`, key, { shouldDirty: true });
  });

  return (
    <section aria-labelledby="step-criteria-title">
      <h2 id="step-criteria-title" className="text-xl font-bold">
        3. Critérios de acessibilidade
      </h2>
      <p className="field-hint mt-1">
        Marque como cada item funciona no local. Se não souber, escolha “Não confirmado”.
        “Incerto” não é uma opção: ele aparece no resumo quando “possui” e “não possui” ficam
        próximos.
      </p>
      {formState.errors.criteria && (
        <div className="mt-2">
          <ErrorMessage>Confira todos os critérios antes de continuar.</ErrorMessage>
        </div>
      )}
      {error && (
        <div className="mt-2">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}

      <div className="criteria-grid mt-4">
        {criteria.map((criterion, index) => {
          const info = catalog.find((item) => item.key === criterion.key);
          const label = info?.label ?? criterion.key;
          return (
            <fieldset key={criterion.key} className="criterion-card">
              <legend className="font-bold">{label}</legend>
              {info?.description && <p className="text-sm text-muted">{info.description}</p>}
              <div className="status-options">
                {CONTRIBUTION_STATUSES.map((status) => {
                  const meta = STATUS_META[status];
                  return (
                    <label key={status} className="status-option">
                      <input
                        type="radio"
                        value={status}
                        aria-label={`${meta.label}: ${meta.description}`}
                        title={meta.description}
                        {...register(`criteria.${index}.status`)}
                      />
                      <span className={`status-shape shape-${meta.shape}`} aria-hidden="true">
                        {meta.symbol}
                      </span>
                      <span>{meta.label}</span>
                    </label>
                  );
                })}
              </div>
              <div className="mt-3">
                <TextField
                  label={`Observação para ${label} (opcional)`}
                  {...register(`criteria.${index}.note`)}
                />
                <label className="field-label" htmlFor={`evidence-${criterion.key}`}>
                  Foto-evidência para {label} (opcional, até 5 MB)
                </label>
                <input
                  id={`evidence-${criterion.key}`}
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={(event) => void upload(index, event.target.files?.[0])}
                />
                {uploading === index && (
                  <p className="field-hint mt-1" role="status">
                    Enviando imagem…
                  </p>
                )}
                {criterion.evidenceKey && (
                  <p className="field-hint mt-1" role="status">
                    Foto anexada ✓
                  </p>
                )}
              </div>
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
