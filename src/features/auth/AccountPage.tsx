import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Reveal } from '../../components/motion/Reveal';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, LiveRegion, Skeleton, SuccessMessage } from '../../components/ui/Feedback';
import { api, apiErrorMessage } from '../../lib/apiClient';
import { formatShortDate } from '../../lib/format';
import { useUiStore } from '../../store/ui';
import { AuthButtons } from './AuthButtons';
import { useAuth } from './useAuth';
import { useMyContributions } from './useMyContributions';

const CONTRIBUTION_STATUS_LABELS = {
  pending: 'Em análise',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
} as const;

const CONTRIBUTION_TYPE_LABELS = {
  new_place: 'Novo local',
  update_criteria: 'Atualização de critérios',
  correction: 'Correção',
} as const;

export function AccountPage() {
  const { user, status, isAuthenticated, signOut } = useAuth();
  const myContributions = useMyContributions(isAuthenticated);
  const contributions = myContributions.data?.data ?? [];
  const announce = useUiStore((state) => state.announce);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [exportError, setExportError] = useState('');
  const [message, setMessage] = useState('');
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  if (status === 'loading') {
    return (
      <div className="page page--narrow">
        <Skeleton label="Carregando conta…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page page--narrow account-page">
        <header className="page-header">
          <div className="page-header-copy">
            <p className="micro">Conta · Masn</p>
            <h1 className="page-title">Minha conta</h1>
            <p className="page-lead">Entre para acompanhar suas contribuições.</p>
          </div>
        </header>
        <section className="account-panel" aria-label="Entrar na conta">
          <AuthButtons />
        </section>
      </div>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await api.delete('/me');
      setConfirming(false);
      setMessage('Conta excluída.');
      announce('Conta excluída com sucesso.');
      await signOut();
    } catch (deleteError) {
      setError(apiErrorMessage(deleteError, 'Não foi possível excluir a conta. Tente novamente.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setExportError('');
    try {
      const data = await api.get<unknown>('/me/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'masn-dados.json';
      link.click();
      URL.revokeObjectURL(url);
      setMessage('Exportação de dados iniciada.');
      announce('Exportação de dados iniciada.');
    } catch (exportFailure) {
      setExportError(apiErrorMessage(exportFailure, 'Não foi possível exportar os dados.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page page--narrow account-page">
      <LiveRegion message={message} />
      <header className="page-header">
        <div className="page-header-copy">
          <p className="micro">Conta · Masn</p>
          <h1 className="page-title">Minha conta</h1>
        </div>
      </header>

      {message && <SuccessMessage>{message}</SuccessMessage>}

      <Reveal className="account-page" stagger>
        <section className="account-panel" aria-labelledby="profile-title" data-stagger>
          <h2 id="profile-title" className="account-panel-title">
            Perfil
          </h2>
          <dl className="profile-list">
            <div className="profile-row">
              <dt className="profile-label">Nome</dt>
              <dd className="profile-value">{user?.displayName || 'Contribuidor anônimo'}</dd>
            </div>
            <div className="profile-row">
              <dt className="profile-label">Identificador</dt>
              <dd className="profile-value profile-value--mono">{user?.id}</dd>
            </div>
            <div className="profile-row">
              <dt className="profile-label">Permissão</dt>
              <dd className="profile-value">{user?.role}</dd>
            </div>
          </dl>
          <p className="account-note">Sem e-mail ou dados pessoais além do nome opcional.</p>
        </section>

        <section className="account-panel" aria-labelledby="contrib-title" data-stagger>
          <h2 id="contrib-title" className="account-panel-title">
            Contribuições
          </h2>
          {myContributions.isPending ? (
            <Skeleton label="Carregando contribuições…" />
          ) : myContributions.isError ? (
            <ErrorMessage>Não foi possível carregar suas contribuições.</ErrorMessage>
          ) : (
            <>
              <p className="submission-count" role="status">
                {myContributions.data?.meta.total ?? 0}
              </p>
              <p className="submission-caption">enviadas por você</p>
              {contributions.length > 0 ? (
                <ul className="submission-list">
                  {contributions.map((contribution) => {
                    const name =
                      contribution.preview.name ?? contribution.place?.name ?? 'Contribuição';
                    return (
                      <li key={contribution.id} className="submission-item">
                        <strong>{name}</strong>
                        <p className="submission-meta">
                          {CONTRIBUTION_STATUS_LABELS[contribution.status]} ·{' '}
                          {CONTRIBUTION_TYPE_LABELS[contribution.type]} ·{' '}
                          {formatShortDate(contribution.createdAt)}
                        </p>
                        {contribution.status === 'rejected' &&
                          contribution.moderation?.reason && (
                            <p className="submission-reason">
                              Motivo: {contribution.moderation.reason}
                            </p>
                          )}
                        {contribution.placeId && (
                          <Link to={`/local/${contribution.placeId}`} className="submission-link">
                            Ver local
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="submission-caption">Nenhuma contribuição enviada ainda.</p>
              )}
              {myContributions.hasNextPage && (
                <div className="account-actions">
                  <Button
                    variant="secondary"
                    onClick={() => void myContributions.fetchNextPage()}
                    disabled={myContributions.isFetchingNextPage}
                  >
                    {myContributions.isFetchingNextPage ? 'Carregando…' : 'Carregar mais'}
                  </Button>
                </div>
              )}
            </>
          )}
          <div className="account-actions">
            <Link to="/contribuir" className="btn btn-secondary">
              Fazer nova contribuição
            </Link>
          </div>
        </section>

        {(user?.role === 'moderator' || user?.role === 'admin') && (
          <section className="account-panel" aria-labelledby="mod-title" data-stagger>
            <h2 id="mod-title" className="account-panel-title">
              Moderação
            </h2>
            <p className="account-note">Revise e aprove as contribuições enviadas pela comunidade.</p>
            <div className="account-actions">
              <Link to="/moderacao" className="btn btn-secondary">
                Abrir fila de contribuições
              </Link>
            </div>
          </section>
        )}

        <section className="account-panel" aria-labelledby="privacy-title" data-stagger>
          <h2 id="privacy-title" className="account-panel-title">
            Privacidade e dados
          </h2>
          <p className="account-note">
            Exporte seus dados ou consulte como suas informações são tratadas.
          </p>
          <div className="account-actions">
            <Button variant="secondary" onClick={() => void handleExport()} disabled={exporting}>
              {exporting ? 'Exportando…' : 'Exportar meus dados'}
            </Button>
            <Link to="/privacidade" className="btn btn-secondary">
              Privacidade
            </Link>
            <Link to="/termos" className="btn btn-secondary">
              Termos
            </Link>
            <Link to="/acessibilidade" className="btn btn-secondary">
              Acessibilidade
            </Link>
          </div>
          {exportError && <ErrorMessage>{exportError}</ErrorMessage>}
        </section>

        <section className="account-panel" aria-labelledby="danger-title" data-stagger>
          <h2 id="danger-title" className="account-panel-title">
            Encerrar
          </h2>
          <div className="account-actions">
            <Button variant="secondary" onClick={() => void signOut()}>
              Sair da conta
            </Button>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Excluir conta
            </Button>
          </div>
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </section>
      </Reveal>

      {confirming && (
        <div className="modal-backdrop">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
          >
            <h2 id="confirm-delete-title" className="modal-title">
              Excluir conta permanentemente?
            </h2>
            <p className="modal-text">Esta ação remove sua sessão e os dados da conta. Não é possível desfazer.</p>
            <div className="modal-actions">
              <Button
                ref={cancelRef}
                variant="secondary"
                onClick={() => setConfirming(false)}
                disabled={deleting}
              >
                Cancelar
              </Button>
              <Button variant="danger" onClick={() => void handleDelete()} disabled={deleting}>
                {deleting ? 'Excluindo…' : 'Sim, excluir'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
