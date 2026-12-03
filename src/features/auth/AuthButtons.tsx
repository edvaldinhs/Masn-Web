import { useState } from 'react';
import { Link } from 'react-router';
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
    <div className="auth-stack">
      <GoogleSignInButton />
      {DEV_AUTH_ENABLED && (
        <>
          <div className="divider" aria-hidden="true">
            ou
          </div>
          <Button fullWidth onClick={() => void handleDemo()} disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar como demo'}
          </Button>
          <p className="auth-hint">Modo demo disponível apenas fora de produção.</p>
        </>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <p className="auth-hint">
        Ao entrar, você concorda com os <Link to="/termos">Termos de Uso</Link> e a{' '}
        <Link to="/privacidade">Política de Privacidade</Link>.
      </p>
    </div>
  );
}
