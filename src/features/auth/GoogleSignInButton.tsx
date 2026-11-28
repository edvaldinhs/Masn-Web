import { useEffect, useRef, useState } from 'react';
import { googleConfigured, loadGoogleIdentityServices, setupGoogleButton } from '../../lib/auth';
import { useAuth } from './useAuth';

/** Botão oficial do Google Identity Services quando VITE_GOOGLE_CLIENT_ID está definido. */
export function GoogleSignInButton() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { signInWithGoogle } = useAuth();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !googleConfigured()) return;
    let cancelled = false;
    setupGoogleButton(container, (idToken) => {
      void signInWithGoogle(idToken).catch(() => setState('error'));
    }).then((ok) => {
      if (!cancelled) setState(ok ? 'ready' : 'error');
    });
    return () => {
      cancelled = true;
    };
  }, [signInWithGoogle]);

  if (!googleConfigured()) {
    return (
      <p className="field-hint" role="note">
        Login com Google indisponível: defina <code>VITE_GOOGLE_CLIENT_ID</code>. Você também pode
        entrar como demo.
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
      {state === 'error' && (
        <button
          type="button"
          className="btn btn-secondary mt-2 min-h-11 rounded-lg px-4"
          onClick={() => {
            void loadGoogleIdentityServices().then((ok) => {
              if (ok && window.google?.accounts?.id?.prompt) window.google.accounts.id.prompt();
              else setState('error');
            });
          }}
        >
          Tentar entrar com Google novamente
        </button>
      )}
    </div>
  );
}
