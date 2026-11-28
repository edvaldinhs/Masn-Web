import { GOOGLE_CLIENT_ID } from './env';

interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  locale?: string;
  ux_mode?: 'popup' | 'redirect';
}

interface GoogleAccounts {
  id: {
    initialize: (config: GoogleIdConfiguration) => void;
    renderButton: (
      element: HTMLElement,
      options: {
        theme?: 'outline' | 'filled_blue' | 'filled_black';
        size?: 'large' | 'medium' | 'small';
        width?: number;
        locale?: string;
        text?: 'signin_with' | 'signup_with' | 'continue_with';
      },
    ) => void;
    prompt?: () => void;
  };
}

declare global {
  interface Window {
    google?: { accounts: GoogleAccounts };
  }
}

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
let scriptPromise: Promise<boolean> | null = null;

/** Carrega o Google Identity Services sob demanda (sem chaves secretas no front). */
export function loadGoogleIdentityServices(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SCRIPT_URL}"]`);
    const script = existing ?? document.createElement('script');
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (!ok) scriptPromise = null;
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), 12_000);
    script.addEventListener('load', () => {
      window.clearTimeout(timer);
      finish(Boolean(window.google?.accounts?.id));
    });
    script.addEventListener('error', () => {
      window.clearTimeout(timer);
      finish(false);
    });
    if (!existing) {
      script.src = GIS_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
  return scriptPromise;
}

export async function setupGoogleButton(
  container: HTMLElement,
  onCredential: (idToken: string) => void,
): Promise<boolean> {
  if (!GOOGLE_CLIENT_ID) return false;
  const ready = await loadGoogleIdentityServices();
  if (!ready || !window.google?.accounts?.id) return false;
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: (response) => onCredential(response.credential),
    locale: 'pt-BR',
  });
  window.google.accounts.id.renderButton(container, {
    theme: 'outline',
    size: 'large',
    width: 280,
    locale: 'pt-BR',
    text: 'continue_with',
  });
  return true;
}

export function googleConfigured(): boolean {
  return GOOGLE_CLIENT_ID.length > 0;
}
