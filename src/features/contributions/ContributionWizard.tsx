import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, LiveRegion, Skeleton, SuccessMessage } from '../../components/ui/Feedback';
import { api, apiErrorMessage } from '../../lib/apiClient';
import { parseLatLng } from '../../lib/geo';
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';
import { queryKeys } from '../../lib/queryKeys';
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
      <header className="wizard-header">
        <p className="micro">Contribuição · Masn</p>
        <h1 className="wizard-title">Contribuir com um local</h1>
        <p className="wizard-lead">Leva cerca de 3 minutos.</p>
      </header>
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
  const announce = useUiStore((state) => state.announce);
  const queryClient = useQueryClient();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState<{
    message: string;
    id: string;
    status: Contribution['status'];
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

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

  useGSAP(
    () => {
      const formElement = formRef.current;
      if (!formElement || !motionAllowed()) return;
      const panel = formElement.querySelector('.step-panel');
      if (!panel) return;
      gsap.from(panel, {
        autoAlpha: 0,
        y: 8,
        duration: 0.3,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      });
    },
    { scope: formRef, dependencies: [step] },
  );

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
        <div className="wizard-card wizard-auth">
          <h2 className="step-title">Entre para contribuir</h2>
          <p className="step-lead">O rascunho fica salvo neste dispositivo e continua após o login.</p>
          <AuthButtons />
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
      const approved = response.data.status === 'approved';
      setSuccess({ message, id: response.data.id, status: response.data.status });
      void queryClient.invalidateQueries({ queryKey: queryKeys.myContributions });
      clearDraft();
      announce(approved ? `Publicado. ${message}` : `Enviado para revisão. ${message}`);
    } catch (error) {
      setSubmitError(apiErrorMessage(error, 'Não foi possível enviar. Tente novamente.'));
      announce('Falha ao enviar a contribuição.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <WizardPage>
        <div className="wizard-card wizard-success">
          <SuccessMessage>
            <h2 className="wizard-success-title">
              {success.status === 'approved' ? 'Contribuição publicada' : 'Enviado para revisão'}
            </h2>
            <p>{success.message}</p>
            <p className="wizard-success-protocol">Protocolo: {success.id}</p>
          </SuccessMessage>
          <div className="wizard-success-actions">
            <Link className="btn btn-primary" to="/">
              Voltar ao mapa
            </Link>
            <Link
              className="btn btn-secondary"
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
          <li
            key={name}
            className={`step-item ${index < step ? 'is-done' : ''} ${
              index === step ? 'is-active' : ''
            }`}
            aria-current={index === step ? 'step' : undefined}
          >
            <span className="step-number">{index + 1}</span>
            <span className="step-name">{name}</span>
          </li>
        ))}
      </ol>

      <FormProvider {...form}>
        <form
          ref={formRef}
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
            <div className="step-error">
              <ErrorMessage>{submitError}</ErrorMessage>
            </div>
          )}

          <div className="step-actions">
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                Voltar
              </Button>
            )}
            {step < 3 && (
              <Button type="submit" className="step-next">
                Continuar
              </Button>
            )}
            {step === 3 && (
              <span className="step-note" role="note">
                Ao enviar, você concorda com a revisão das informações pela equipe Masn.
              </span>
            )}
          </div>
        </form>
      </FormProvider>
    </WizardPage>
  );
}
