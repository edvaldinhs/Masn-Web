import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Reveal } from '../../components/motion/Reveal';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, LiveRegion, Skeleton, SuccessMessage } from '../../components/ui/Feedback';
import { api, apiErrorMessage } from '../../lib/apiClient';
import { formatShortDate } from '../../lib/format';
import { useDraftStore } from '../../store/draft';
import { useUiStore } from '../../store/ui';
import { AuthButtons } from './AuthButtons';
import { useAuth } from './useAuth';

export function AccountPage() {
  const { user, status, isAuthenticated, signOut } = useAuth();
  const submissions = useDraftStore((state) => state.submissions);
  const announce = useUiStore((state) => state.announce);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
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
          <p className="submission-count" role="status">
            {submissions.length}
          </p>
          <p className="submission-caption">enviadas neste dispositivo</p>
          {submissions.length > 0 && (
            <ul className="submission-list">
              {submissions.slice(0, 10).map((submission) => (
                <li key={submission.id} className="submission-item">
                  <strong>{submission.name}</strong>
                  <p className="submission-meta">
                    {submission.status} · {formatShortDate(submission.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="account-actions">
            <Link to="/contribuir" className="btn btn-secondary">
              Fazer nova contribuição
            </Link>
          </div>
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
