import { SelectField, TextAreaField, TextField } from '../../components/ui/Field';
import { useFormContext } from 'react-hook-form';
import { weekdayLabel } from '../../lib/format';
import { CATEGORIES, CATEGORY_LABELS } from '../../types/api';
import type { WizardFormValues } from './contributionSchema';

export function StepBasicInfo() {
  const { register, formState } = useFormContext<WizardFormValues>();
  const errors = formState.errors;

  return (
    <section className="step-panel" aria-labelledby="step-basic-title">
      <div>
        <h2 id="step-basic-title" className="step-title">
          2. Dados básicos
        </h2>
        <p className="step-lead">Campos opcionais podem ficar em branco.</p>
      </div>

      <div className="field-group">
        <TextField
          label="Nome do local"
          required
          autoComplete="organization"
          error={errors.name?.message}
          {...register('name')}
        />
        <SelectField
          label="Categoria"
          options={CATEGORIES.map((category) => ({
            value: category,
            label: CATEGORY_LABELS[category],
          }))}
          {...register('category')}
        />
        <TextAreaField label="Descrição (opcional)" rows={3} {...register('description')} />
      </div>

      <fieldset className="field-group">
        <legend className="field-label field-legend">Endereço</legend>
        <div className="review-grid">
          <TextField label="Rua (opcional)" {...register('street')} />
          <TextField label="Número (opcional)" {...register('number')} />
          <TextField label="Complemento (opcional)" {...register('complement')} />
          <TextField label="Bairro (opcional)" {...register('neighborhood')} />
          <TextField label="Cidade" required error={errors.city?.message} {...register('city')} />
          <TextField label="Estado" required error={errors.state?.message} {...register('state')} />
          <TextField label="CEP (opcional)" inputMode="numeric" {...register('postalCode')} />
        </div>
      </fieldset>

      <fieldset className="field-group">
        <legend className="field-label field-legend">Contatos</legend>
        <div className="review-grid">
          <TextField label="Telefone (opcional)" type="tel" {...register('phone')} />
          <TextField label="WhatsApp (opcional)" type="tel" {...register('whatsapp')} />
          <TextField label="SMS (opcional)" type="tel" {...register('sms')} />
          <TextField label="Site (opcional)" type="url" {...register('website')} />
        </div>
      </fieldset>

      <fieldset className="field-group">
        <legend className="field-label field-legend">Horários (opcional)</legend>
        <div className="hours-grid">
          <div className="hours-head" aria-hidden="true">
            <span>Dia</span>
            <span>Abertura</span>
            <span>Fechamento</span>
          </div>
          {Array.from({ length: 7 }, (_, day) => (
            <div key={day} className="hours-row">
              <span className="hours-day">{weekdayLabel(day)}</span>
              <input
                type="time"
                className="input"
                aria-label={`Abertura — ${weekdayLabel(day)}`}
                {...register(`openingHours.${day}.open`)}
              />
              <input
                type="time"
                className="input"
                aria-label={`Fechamento — ${weekdayLabel(day)}`}
                {...register(`openingHours.${day}.close`)}
              />
            </div>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
