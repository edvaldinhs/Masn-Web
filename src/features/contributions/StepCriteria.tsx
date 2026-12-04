import { ErrorMessage } from '../../components/ui/Feedback';
import { TextField } from '../../components/ui/Field';
import { getCriteriaIcon } from '../../lib/icons';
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
    <section className="step-panel" aria-labelledby="step-criteria-title">
      <div>
        <h2 id="step-criteria-title" className="step-title">
          3. Critérios de acessibilidade
        </h2>
        <p className="step-lead">
          Marque como cada item funciona. Sem informação? Use “Não confirmado”.
        </p>
      </div>

      {formState.errors.criteria && (
        <div className="step-error">
          <ErrorMessage>Confira todos os critérios antes de continuar.</ErrorMessage>
        </div>
      )}
      {error && (
        <div className="step-error">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}

      <div className="criteria-grid">
        {criteria.map((criterion, index) => {
          const info = catalog.find((item) => item.key === criterion.key);
          const label = info?.label ?? criterion.key;
          const CriterionIcon = getCriteriaIcon(criterion.key);
          return (
            <fieldset key={criterion.key} className="criterion-card">
              <legend className="criterion-legend">
                <CriterionIcon className="criterion-icon" size={18} aria-hidden="true" />
                <span>{label}</span>
              </legend>
              {info?.description && <p className="criterion-help">{info.description}</p>}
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
              <div className="criterion-extra">
                <TextField
                  label={`Observação para ${label} (opcional)`}
                  {...register(`criteria.${index}.note`)}
                />
                <label className="field-label" htmlFor={`evidence-${criterion.key}`}>
                  Foto-evidência (opcional, até 5 MB)
                </label>
                <input
                  id={`evidence-${criterion.key}`}
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={(event) => void upload(index, event.target.files?.[0])}
                />
                {uploading === index && (
                  <p className="field-hint" role="status">
                    Enviando imagem…
                  </p>
                )}
                {criterion.evidenceKey && (
                  <p className="field-hint" role="status">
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
