import { useEffect, useRef, useState } from 'react';
import { IS_PROD } from '../../lib/env';
import {
  googleConfigured,
  loadGoogleIdentityServices,
  promptGoogleLogin,
  setupGoogleButton,
} from '../../lib/auth';
import { captureError } from '../../lib/telemetry';
import { useAuth } from './useAuth';

/** Botão oficial do Google Identity Services quando VITE_GOOGLE_CLIENT_ID está definido. */
export function GoogleSignInButton() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { signInWithGoogle } = useAuth();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !googleConfigured()) return;
    let cancelled = false;
    setupGoogleButton(
      container,
      (idToken) => {
        void signInWithGoogle(idToken).catch((signInError) => {
          if (cancelled) return;
          setError(
            'Não foi possível entrar com o Google. Verifique se a janela de consentimento foi bloqueada e tente novamente.',
          );
          setState('error');
          captureError(signInError, { source: 'google-sign-in' });
        });
      },
      (message) => {
        if (cancelled) return;
        setError(message);
        setState('error');
      },
    ).then((ok) => {
      if (!cancelled) setState(ok ? 'ready' : 'error');
    });
    return () => {
      cancelled = true;
    };
  }, [signInWithGoogle]);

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
            setError('');
            void loadGoogleIdentityServices().then((ok) => {
              if (ok) {
                promptGoogleLogin((message) => {
                  setError(message);
                  setState('error');
                });
              } else {
                setError(
                  'Não foi possível carregar o login com o Google. Verifique sua conexão e tente novamente.',
                );
                setState('error');
              }
            });
          }}
        >
          Tentar entrar com Google novamente
        </button>
      )}
    </div>
  );
}
