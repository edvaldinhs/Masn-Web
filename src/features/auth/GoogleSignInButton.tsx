import { useCallback, useEffect, useRef, useState } from 'react';
import { apiErrorMessage } from '../../lib/apiClient';
import { IS_PROD } from '../../lib/env';
import { googleConfigured, promptGoogleLogin, setupGoogleButton } from '../../lib/auth';
import { captureError } from '../../lib/telemetry';
import { useAuth } from './useAuth';

/** Botão oficial do Google Identity Services quando VITE_GOOGLE_CLIENT_ID está definido. */
export function GoogleSignInButton() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { signInWithGoogle } = useAuth();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
    };
  }, []);

  const runSetup = useCallback(async (): Promise<boolean> => {
    const container = containerRef.current;
    if (!container || !googleConfigured()) return false;

    const runId = ++runIdRef.current;
    setError('');
    setState('loading');

    const ok = await setupGoogleButton(
      container,
      (idToken) => {
        void signInWithGoogle(idToken).catch((signInError) => {
          if (!mountedRef.current) return;
          setError(
            apiErrorMessage(
              signInError,
              'Não foi possível entrar com o Google. Verifique sua conexão e tente novamente.',
            ),
          );
          setState('error');
          captureError(signInError, { source: 'google-sign-in' });
        });
      },
      (message) => {
        if (!mountedRef.current || runIdRef.current !== runId) return;
        setError(message);
        setState('error');
      },
    );

    if (!mountedRef.current || runIdRef.current !== runId) return false;
    if (!ok) {
      setState('error');
      return false;
    }
    setState('ready');
    return true;
  }, [signInWithGoogle]);

  useEffect(() => {
    void runSetup();
    return () => {
      runIdRef.current += 1;
    };
  }, [runSetup]);

  const retry = useCallback(async () => {
    const ok = await runSetup();
    if (!ok || !mountedRef.current) return;
    const runId = runIdRef.current;
    promptGoogleLogin((message) => {
      if (!mountedRef.current || runIdRef.current !== runId) return;
      setError(message);
      setState('error');
    });
  }, [runSetup]);

  if (!googleConfigured()) {
    return (
      <p className="auth-hint" role="note">
        {IS_PROD
          ? 'Login com Google não configurado neste build.'
          : 'Google não configurado. Use o modo demo para entrar.'}
      </p>
    );
  }

  return (
    <div>
      <div
        ref={containerRef}
        data-testid="google-sign-in-button"
        aria-label="Entrar com Google"
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {state === 'error' && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            void retry();
          }}
        >
          Tentar entrar com Google novamente
        </button>
      )}
    </div>
  );
}
