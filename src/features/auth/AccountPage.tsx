import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, LiveRegion, Skeleton, SuccessMessage } from '../../components/ui/Feedback';
import { api, isApiError } from '../../lib/apiClient';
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
      <div className="mx-auto max-w-2xl p-6">
        <Skeleton label="Carregando conta…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <h1 className="text-2xl font-black text-brand">Minha conta</h1>
        <p className="field-hint mt-1">Entre para ver seu perfil e suas contribuições.</p>
        <div className="wizard-card mt-4">
          <AuthButtons />
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await api.delete('/me');
      setConfirming(false);
      setMessage('Conta excluída. Seus dados foram removidos da API.');
      announce('Conta excluída com sucesso.');
      await signOut();
    } catch (deleteError) {
      setError(
        isApiError(deleteError)
          ? deleteError.message
          : 'Não foi possível excluir a conta. Tente novamente.',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <LiveRegion message={message} />
      <h1 className="text-2xl font-black text-brand">Minha conta</h1>

      {message && (
        <div className="mt-4">
          <SuccessMessage>{message}</SuccessMessage>
        </div>
      )}

      <section className="wizard-card mt-4" aria-labelledby="profile-title">
        <h2 id="profile-title" className="text-lg font-bold">
          Perfil
        </h2>
        <dl className="mt-2 space-y-1">
          <div>
            <dt className="text-muted">Nome</dt>
            <dd className="font-semibold">{user?.displayName || 'Contribuidor anônimo'}</dd>
          </div>
          <div>
            <dt className="text-muted">Identificador</dt>
            <dd className="font-mono text-sm">{user?.id}</dd>
          </div>
          <div>
            <dt className="text-muted">Permissão</dt>
            <dd>{user?.role}</dd>
          </div>
        </dl>
        <p className="field-hint mt-3">
          Não guardamos e-mail nem dados pessoais além do nome opcional exibido acima.
        </p>
      </section>

      <section className="wizard-card mt-4" aria-labelledby="contrib-title">
        <h2 id="contrib-title" className="text-lg font-bold">
          Minhas contribuições
        </h2>
        <p className="mt-1 text-3xl font-black text-brand" role="status">
          {submissions.length}
        </p>
        <p className="field-hint">contribuições enviadas neste dispositivo</p>
        {submissions.length > 0 && (
          <ul className="mt-3 space-y-2">
            {submissions.slice(0, 10).map((submission) => (
              <li key={submission.id} className="info-tile">
                <strong>{submission.name}</strong>
                <p className="text-sm text-muted">
                  {submission.status} · {formatShortDate(submission.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link
          to="/contribuir"
          className="btn btn-secondary mt-4 inline-flex min-h-11 items-center rounded-lg px-4"
        >
          Fazer nova contribuição
        </Link>
        <p className="field-hint mt-2">
          O contrato da API não expõe histórico por usuário; a contagem acima é local e não substitui
          o painel de moderação.
        </p>
      </section>

      <section className="wizard-card mt-4" aria-labelledby="danger-title">
        <h2 id="danger-title" className="text-lg font-bold">
          Encerrar
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void signOut()}>
            Sair da conta
          </Button>
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Excluir conta
          </Button>
        </div>
        {error && (
          <div className="mt-3">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        )}
      </section>

      {confirming && (
        <div className="fixed inset-0 z-[2000] grid place-items-center bg-black/50 p-4">
          <div className="wizard-card m-0 max-w-md" role="dialog" aria-modal="true" aria-labelledby="confirm-delete-title">
            <h2 id="confirm-delete-title" className="text-lg font-bold">
              Excluir conta permanentemente?
            </h2>
            <p className="mt-2">Esta ação remove sua sessão e os dados da conta na API. Não é possível desfazer.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button ref={cancelRef} variant="secondary" onClick={() => setConfirming(false)} disabled={deleting}>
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
