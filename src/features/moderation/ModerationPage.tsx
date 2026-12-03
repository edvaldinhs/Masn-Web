import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, LiveRegion, Skeleton } from '../../components/ui/Feedback';
import { api, apiErrorMessage } from '../../lib/apiClient';
import { formatDate } from '../../lib/format';
import { queryKeys } from '../../lib/queryKeys';
import { useUiStore } from '../../store/ui';
import { AuthButtons } from '../auth/AuthButtons';
import { useAuth } from '../auth/useAuth';
import { useModerationQueue } from './useModerationQueue';
import {
  CATEGORY_LABELS,
  type Contribution,
  type Status,
} from '../../types/api';

type ModerationStatus = Contribution['status'];

const TABS: Array<{ value: ModerationStatus; label: string }> = [
  { value: 'pending', label: 'Pendentes' },
  { value: 'approved', label: 'Aprovadas' },
  { value: 'rejected', label: 'Rejeitadas' },
];

const TYPE_LABELS: Record<Contribution['type'], string> = {
  new_place: 'Novo local',
  update_criteria: 'Atualização de critérios',
  correction: 'Correção',
};

const CRITERION_STATUS_LABELS: Record<Status, string> = {
  possui: 'Possui',
  nao_possui: 'Não possui',
  nao_confirmado: 'Não confirmado',
};

const CRITERION_STATUSES: Status[] = ['possui', 'nao_possui', 'nao_confirmado'];

function countCriteria(contribution: Contribution, status: Status): number {
  return contribution.preview.criteria.filter((criterion) => criterion.status === status).length;
}

interface ModerationQueueProps {
  status: ModerationStatus;
  announce: (message: string) => void;
}

function ModerationQueue({ status, announce }: ModerationQueueProps) {
  const queryClient = useQueryClient();
  const queue = useModerationQueue(status, true);
  const [actionError, setActionError] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['moderation'] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.myContributions });
    void queryClient.invalidateQueries({ queryKey: ['places'] });
  };

  const approve = useMutation<{ data: { name: string } }, Error, string>({
    mutationFn: (id) =>
      api.post<{ data: { name: string } }>(`/moderation/${encodeURIComponent(id)}/approve`),
    onSuccess: (response) => {
      setActionError('');
      setRejectingId(null);
      announce(`Contribuição aprovada: ${response.data.name}.`);
      invalidate();
    },
    onError: (error) => setActionError(apiErrorMessage(error, 'Não foi possível aprovar.')),
  });

  const reject = useMutation<unknown, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) =>
      api.post(`/moderation/${encodeURIComponent(id)}/reject`, reason ? { reason } : {}),
    onSuccess: () => {
      setActionError('');
      setRejectingId(null);
      setReason('');
      announce('Contribuição rejeitada.');
      invalidate();
    },
    onError: (error) => setActionError(apiErrorMessage(error, 'Não foi possível rejeitar.')),
  });

  if (queue.isPending) return <Skeleton label="Carregando fila de contribuições…" />;

  if (queue.isError) {
    return (
      <ErrorMessage>
        Não foi possível carregar a fila. Verifique sua conexão e tente novamente.
      </ErrorMessage>
    );
  }

  const items = queue.data?.data ?? [];

  return (
    <div className="moderation-queue">
      <LiveRegion message={actionError} />
      {actionError && <ErrorMessage>{actionError}</ErrorMessage>}

      {items.length === 0 ? (
        <p className="submission-caption">Nenhuma contribuição nesta fila.</p>
      ) : (
        <ul className="moderation-list">
          {items.map((item) => {
            const name = item.preview.name ?? item.place?.name ?? 'Contribuição';
            const pending = status === 'pending';
            return (
              <li key={item.id} className="moderation-card">
                <header className="moderation-card-head">
                  <div>
                    <p className="micro">{TYPE_LABELS[item.type]}</p>
                    <h2 className="moderation-card-title">{name}</h2>
                    {item.preview.category && (
                      <p className="submission-meta">{CATEGORY_LABELS[item.preview.category]}</p>
                    )}
                  </div>
                  <p className="submission-meta">{formatDate(item.createdAt)}</p>
                </header>

                <ul className="moderation-criteria" aria-label="Critérios informados">
                  {CRITERION_STATUSES.map((criterionStatus) => (
                    <li key={criterionStatus} className="moderation-criterion">
                      <span className={`status-dot ${`status-${criterionStatus.replace('_', '-')}`}`} aria-hidden="true" />
                      {CRITERION_STATUS_LABELS[criterionStatus]}:{' '}
                      <strong>{countCriteria(item, criterionStatus)}</strong>
                    </li>
                  ))}
                </ul>

                {item.moderation?.reason && (
                  <p className="submission-reason">Motivo registrado: {item.moderation.reason}</p>
                )}

                {pending && (
                  <div className="moderation-actions">
                    <Button
                      onClick={() => approve.mutate(item.id)}
                      disabled={approve.isPending || reject.isPending}
                    >
                      {approve.isPending && approve.variables === item.id
                        ? 'Aprovando…'
                        : 'Aprovar'}
                    </Button>
                    {rejectingId === item.id ? (
                      <div className="moderation-reject">
                        <label className="field-label" htmlFor={`reason-${item.id}`}>
                          Motivo da rejeição (opcional)
                        </label>
                        <input
                          id={`reason-${item.id}`}
                          className="filter-input"
                          value={reason}
                          maxLength={500}
                          onChange={(event) => setReason(event.target.value)}
                        />
                        <div className="moderation-reject-actions">
                          <Button
                            variant="danger"
                            onClick={() => reject.mutate({ id: item.id, reason })}
                            disabled={reject.isPending}
                          >
                            {reject.isPending ? 'Rejeitando…' : 'Confirmar rejeição'}
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setRejectingId(null);
                              setReason('');
                            }}
                            disabled={reject.isPending}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setRejectingId(item.id);
                          setReason('');
                        }}
                        disabled={approve.isPending || reject.isPending}
                      >
                        Rejeitar
                      </Button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {queue.hasNextPage && (
        <div className="account-actions">
          <Button
            variant="secondary"
            onClick={() => void queue.fetchNextPage()}
            disabled={queue.isFetchingNextPage}
          >
            {queue.isFetchingNextPage ? 'Carregando…' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ModerationPage() {
  const { user, status, isAuthenticated } = useAuth();
  const announce = useUiStore((state) => state.announce);
  const [tab, setTab] = useState<ModerationStatus>('pending');

  if (status === 'loading') {
    return (
      <div className="page account-page">
        <Skeleton label="Verificando sessão…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page account-page">
        <header className="page-header">
          <div className="page-header-copy">
            <p className="micro">Moderação · Masn</p>
            <h1 className="page-title">Fila de contribuições</h1>
            <p className="page-lead">Entre com uma conta de moderador para revisar contribuições.</p>
          </div>
        </header>
        <section className="account-panel" aria-label="Entrar na conta">
          <AuthButtons />
        </section>
      </div>
    );
  }

  const canModerate = user?.role === 'moderator' || user?.role === 'admin';
  if (!canModerate) {
    return (
      <div className="page account-page">
        <header className="page-header">
          <div className="page-header-copy">
            <p className="micro">Moderação · Masn</p>
            <h1 className="page-title">Acesso restrito</h1>
            <p className="page-lead">
              Sua conta não tem permissão para revisar contribuições.
            </p>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="page account-page">
      <header className="page-header">
        <div className="page-header-copy">
          <p className="micro">Moderação · Masn</p>
          <h1 className="page-title">Fila de contribuições</h1>
          <p className="page-lead">Revise e aprove as informações enviadas pela comunidade.</p>
        </div>
      </header>

      <div className="moderation-tabs" role="tablist" aria-label="Status da fila">
        {TABS.map((entry) => (
          <button
            key={entry.value}
            type="button"
            role="tab"
            aria-selected={tab === entry.value}
            className={`btn ${tab === entry.value ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setTab(entry.value);
              announce(`Fila: ${entry.label}.`);
            }}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <ModerationQueue key={tab} status={tab} announce={announce} />
    </div>
  );
}
