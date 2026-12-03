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

interface GooglePromptNotification {
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
  getNotDisplayedReason?: () => string;
  getSkippedReason?: () => string;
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
    prompt?: (callback?: (notification: GooglePromptNotification) => void) => void;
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
    // Uma tentativa anterior pode ter deixado um <script> que já disparou erro;
    // ele nunca voltará a emitir load/error, então sempre começamos com um novo.
    document
      .querySelectorAll<HTMLScriptElement>(`script[src="${GIS_SCRIPT_URL}"]`)
      .forEach((element) => element.remove());

    const script = document.createElement('script');
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      scriptPromise = null;
      if (!ok) script.remove();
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
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export async function setupGoogleButton(
  container: HTMLElement,
  onCredential: (idToken: string) => void,
  onError?: (message: string) => void,
): Promise<boolean> {
  if (!GOOGLE_CLIENT_ID) {
    onError?.('Login com Google não configurado. Defina VITE_GOOGLE_CLIENT_ID e recompile.');
    return false;
  }
  const ready = await loadGoogleIdentityServices();
  if (!ready || !window.google?.accounts?.id) {
    onError?.(
      'Não foi possível carregar o login com o Google. Verifique sua conexão e tente novamente.',
    );
    return false;
  }
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: (response) => onCredential(response.credential),
    locale: 'pt-BR',
    ux_mode: 'popup',
  });
  // StrictMode/retry pode chamar o setup mais de uma vez; não duplicar o botão oficial.
  container.replaceChildren();
  window.google.accounts.id.renderButton(container, {
    theme: 'outline',
    size: 'large',
    width: 280,
    locale: 'pt-BR',
    text: 'continue_with',
  });
  return true;
}

/** Tenta novamente o fluxo popup e avisa quando o navegador bloqueia o consentimento. */
export function promptGoogleLogin(onIssue: (message: string) => void): void {
  const id = window.google?.accounts?.id;
  if (!id?.prompt) {
    onIssue('O login com o Google não está pronto. Tente recarregar a página.');
    return;
  }
  id.prompt((notification) => {
    const reason = notification.isNotDisplayed()
      ? notification.getNotDisplayedReason?.()
      : notification.isSkippedMoment()
        ? notification.getSkippedReason?.()
        : undefined;
    if (
      reason &&
      ['popup_blocked_by_browser', 'consent_required', 'invalid_client', 'missing_client_id', 'network_error'].includes(
        reason,
      )
    ) {
      onIssue(
        'O Google não abriu a janela de consentimento. Libere pop-ups para este site e tente novamente.',
      );
    }
  });
}

export function googleConfigured(): boolean {
  return GOOGLE_CLIENT_ID.length > 0;
}
