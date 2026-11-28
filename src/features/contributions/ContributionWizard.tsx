import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ErrorMessage, LiveRegion, Skeleton, SuccessMessage } from '../../components/ui/Feedback';
import { isApiError } from '../../lib/apiClient';
import { api } from '../../lib/apiClient';
import { parseLatLng } from '../../lib/geo';
import { useDraftStore } from '../../store/draft';
import { useUiStore } from '../../store/ui';
import type { Contribution } from '../../types/api';
import { AuthButtons } from '../auth/AuthButtons';
import { useAuth } from '../auth/useAuth';
import {
  defaultWizardValues,
  toContributionInput,
  toFormValues,
  toPlaceInput,
  wizardSchema,
  type WizardFormValues,
} from './contributionSchema';
import { StepBasicInfo } from './StepBasicInfo';
import { StepCriteria } from './StepCriteria';
import { StepPickLocation } from './StepPickLocation';
import { StepReview } from './StepReview';
import { FormProvider, useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const STEP_NAMES = ['Ponto', 'Dados', 'Critérios', 'Revisão'];
const STEP_FIELDS: FieldPath<WizardFormValues>[][] = [
  ['mode', 'placeId', 'lat', 'lng'],
  ['name', 'category', 'city', 'state'],
  ['criteria'],
  [],
];

function WizardPage({ children }: { children: ReactNode }) {
  return (
    <div className="wizard-page">
      <h1 className="text-2xl font-black text-brand">Contribuir com um local</h1>
      <p className="field-hint mt-1">Leva cerca de 3 minutos. Seus dados ajudam outras pessoas surdas.</p>
      {children}
    </div>
  );
}

export function ContributionWizard() {
  const { status, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const search = searchParams.toString();
  const editingId = searchParams.get('edit') ?? undefined;
  const initialPoint = useMemo(() => parseLatLng(`?${search}`), [search]);

  const draft = useDraftStore((state) => state.draft);
  const step = useDraftStore((state) => state.step);
  const storedEditingId = useDraftStore((state) => state.editingId);
  const initDraft = useDraftStore((state) => state.initDraft);
  const patchDraft = useDraftStore((state) => state.patchDraft);
  const setStep = useDraftStore((state) => state.setStep);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const recordSubmission = useDraftStore((state) => state.recordSubmission);
  const announce = useUiStore((state) => state.announce);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState<{ message: string; id: string } | null>(null);

  const initialDraft = draft
    ? draft
    : initialPoint
      ? { location: { lat: initialPoint.lat, lng: initialPoint.lng } }
      : null;
  const initialMode: WizardFormValues['mode'] = editingId
    ? 'existing'
    : initialPoint
      ? 'new'
      : 'existing';
  const form = useForm<WizardFormValues>({
    resolver: zodResolver(wizardSchema),
    defaultValues: toFormValues(initialDraft, { placeId: editingId, mode: initialMode }),
    mode: 'onSubmit',
  });
  const { handleSubmit, trigger, watch, setValue } = form;

  useEffect(() => {
    initDraft(
      initialPoint ? { location: { lat: initialPoint.lat, lng: initialPoint.lng } } : undefined,
      editingId,
    );
  }, [initDraft, initialPoint?.lat, initialPoint?.lng, editingId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (editingId) setValue('placeId', editingId);
  }, [editingId, setValue]);

  useEffect(() => {
    const subscription = watch((values) => {
      patchDraft(toPlaceInput(values as WizardFormValues));
    });
    return () => subscription.unsubscribe();
  }, [watch, patchDraft]);

  if (status === 'loading') {
    return (
      <WizardPage>
        <div className="wizard-card">
          <Skeleton label="Verificando sessão…" />
        </div>
      </WizardPage>
    );
  }

  if (!isAuthenticated) {
    return (
      <WizardPage>
        <div className="wizard-card">
          <h2 className="text-lg font-bold">Entre para contribuir</h2>
          <p className="field-hint mt-1">
            Seu rascunho fica salvo neste dispositivo e continua aqui depois do login.
          </p>
          <div className="mt-4">
            <AuthButtons />
          </div>
        </div>
      </WizardPage>
    );
  }

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (!valid) {
      announce('Revise os campos destacados antes de continuar.');
      return;
    }
    setStep(step + 1);
    announce(`Passo ${step + 2} de 4: ${STEP_NAMES[step + 1]}.`);
  };

  const onSubmit = async (values: WizardFormValues) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const targetId = values.placeId ?? editingId ?? storedEditingId;
      const response = targetId
        ? await api.post<{ data: Contribution; message?: string }>(
            `/places/${encodeURIComponent(targetId)}/contributions`,
            toContributionInput(values),
          )
        : await api.post<{ data: Contribution; message?: string }>('/places', toPlaceInput(values));
      const message = response.message ?? 'Contribuição registrada.';
      setSuccess({ message, id: response.data.id });
      recordSubmission({
        id: response.data.id,
        name: values.name,
        createdAt: new Date().toISOString(),
        status: response.data.status,
        placeId: response.data.placeId,
      });
      clearDraft();
      announce(`Enviado para revisão. ${message}`);
    } catch (error) {
      setSubmitError(
        isApiError(error) ? error.message : 'Não foi possível enviar. Tente novamente.',
      );
      announce('Falha ao enviar a contribuição.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <WizardPage>
        <div className="wizard-card">
          <SuccessMessage>
            <h2 className="text-xl font-bold">Enviado para revisão</h2>
            <p>{success.message}</p>
            <p className="mt-1 text-sm">Protocolo: {success.id}</p>
          </SuccessMessage>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn btn-primary inline-flex min-h-11 items-center rounded-lg px-4" to="/">
              Voltar ao mapa
            </Link>
            <Link
              className="btn btn-secondary inline-flex min-h-11 items-center rounded-lg px-4"
              to="/contribuir"
              onClick={() => {
                setSuccess(null);
                form.reset(defaultWizardValues());
              }}
            >
              Contribuir com outro local
            </Link>
          </div>
        </div>
      </WizardPage>
    );
  }

  return (
    <WizardPage>
      <LiveRegion message={`Passo ${step + 1} de 4: ${STEP_NAMES[step]}.`} />
      <ol className="step-list" aria-label="Etapas da contribuição">
        {STEP_NAMES.map((name, index) => (
          <li key={name} aria-current={index === step ? 'step' : undefined}>
            {index + 1}. {name}
          </li>
        ))}
      </ol>

      <FormProvider {...form}>
        <form
          className="wizard-card"
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 3) void goNext();
            else void handleSubmit(onSubmit)(event);
          }}
          noValidate
        >
          {step === 0 && <StepPickLocation />}
          {step === 1 && <StepBasicInfo />}
          {step === 2 && <StepCriteria />}
          {step === 3 && <StepReview submitting={submitting} />}

          {submitError && (
            <div className="mt-4">
              <ErrorMessage>{submitError}</ErrorMessage>
            </div>
          )}

          <div className="step-actions">
            {step > 0 && (
              <button
                type="button"
                className="btn btn-secondary min-h-11 rounded-lg px-4"
                onClick={() => setStep(step - 1)}
              >
                Voltar
              </button>
            )}
            {step < 3 && (
              <button type="submit" className="btn btn-primary min-h-11 rounded-lg px-4">
                Continuar
              </button>
            )}
            {step === 3 && (
              <span className="text-sm text-muted" role="note">
                Ao enviar você concorda com a revisão das informações pela equipe Masn.
              </span>
            )}
          </div>
        </form>
      </FormProvider>
    </WizardPage>
  );
}
