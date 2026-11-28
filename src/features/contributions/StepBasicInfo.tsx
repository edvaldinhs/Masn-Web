import { SelectField, TextAreaField, TextField } from '../../components/ui/Field';
import { useFormContext } from 'react-hook-form';
import { weekdayLabel } from '../../lib/format';
import { CATEGORIES, CATEGORY_LABELS } from '../../types/api';
import type { WizardFormValues } from './contributionSchema';

export function StepBasicInfo() {
  const { register, formState } = useFormContext<WizardFormValues>();
  const errors = formState.errors;

  return (
    <section aria-labelledby="step-basic-title">
      <h2 id="step-basic-title" className="text-xl font-bold">
        2. Dados básicos
      </h2>
      <p className="field-hint mt-1">Campos marcados como opcionais podem ficar em branco.</p>

      <div className="mt-4">
        <TextField
          label="Nome do local"
          required
          autoComplete="organization"
          error={errors.name?.message}
          {...register('name')}
        />
        <SelectField
          label="Categoria"
          options={[
            ...CATEGORIES.map((category) => ({ value: category, label: CATEGORY_LABELS[category] })),
          ]}
          {...register('category')}
        />
        <TextAreaField label="Descrição (opcional)" rows={3} {...register('description')} />
      </div>

      <fieldset className="mt-2">
        <legend className="field-label">Endereço</legend>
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

      <fieldset className="mt-4">
        <legend className="field-label">Contatos (canais escritos são essenciais)</legend>
        <div className="review-grid">
          <TextField label="Telefone (opcional)" type="tel" {...register('phone')} />
          <TextField label="WhatsApp (opcional)" type="tel" {...register('whatsapp')} />
          <TextField label="SMS (opcional)" type="tel" {...register('sms')} />
          <TextField label="Site (opcional)" type="url" {...register('website')} />
        </div>
        <p className="field-hint mt-2">
          Não solicitamos e-mail: a conta é anônima e nenhum endereço de e-mail é armazenado.
        </p>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="field-label">Horários de abertura e fechamento (opcional)</legend>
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
