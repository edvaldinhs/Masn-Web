import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/Feedback';
import { DEV_AUTH_ENABLED } from '../../lib/env';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useAuth } from './useAuth';

/** Botões de login usados no wizard e na página de conta. */
export function AuthButtons() {
  const { signInWithDemo } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemo = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithDemo();
    } catch {
      setError('Não foi possível entrar no modo demo. Verifique se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <GoogleSignInButton />
      {DEV_AUTH_ENABLED && (
        <>
          <div className="divider" aria-hidden="true">
            ou
          </div>
          <Button fullWidth onClick={() => void handleDemo()} disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar como demo'}
          </Button>
          <p className="field-hint">
            Modo demo disponível apenas fora de produção. Nenhum e-mail é solicitado.
          </p>
        </>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}
