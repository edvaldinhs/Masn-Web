import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../src/features/auth/AuthProvider';
import { GoogleSignInButton } from '../src/features/auth/GoogleSignInButton';
import { useAuth } from '../src/features/auth/useAuth';
import { googleConfigured, promptGoogleLogin, setupGoogleButton } from '../src/lib/auth';
import { demoUser } from '../src/test/fixtures';
import { requestLog } from '../src/test/handlers';
import { server } from '../src/test/server';

vi.mock('../src/lib/env', () => ({
  IS_PROD: false,
  API_BASE_URL: '/api/v1',
  GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com',
  DEV_AUTH_ENABLED: false,
  DEV_AUTH_SECRET: 'dev-secret-masn',
  TILE_URL: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  errorReportUrl: () => '',
}));

vi.mock('../src/lib/auth', () => ({
  googleConfigured: vi.fn(() => true),
  setupGoogleButton: vi.fn(),
  promptGoogleLogin: vi.fn(),
  loadGoogleIdentityServices: vi.fn(async () => true),
}));

function StatusProbe() {
  const { status } = useAuth();
  return <p data-testid="status">{status}</p>;
}

function renderButton() {
  return render(
    <AuthProvider>
      <GoogleSignInButton />
      <StatusProbe />
    </AuthProvider>,
  );
}

function credentialCallback() {
  const call = vi.mocked(setupGoogleButton).mock.calls[0];
  if (!call) throw new Error('setupGoogleButton não foi chamado');
  return call[1];
}

beforeEach(() => {
  vi.mocked(googleConfigured).mockReturnValue(true);
  vi.mocked(setupGoogleButton).mockReset();
  vi.mocked(setupGoogleButton).mockResolvedValue(true);
  vi.mocked(promptGoogleLogin).mockReset();
});

describe('GoogleSignInButton', () => {
  it('envia o idToken do Google para a API e autentica', async () => {
    renderButton();
    await waitFor(() => expect(setupGoogleButton).toHaveBeenCalledTimes(1));

    act(() => {
      credentialCallback()('id-token-fake');
    });

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    const login = requestLog.find(
      (item) => item.method === 'POST' && item.url.includes('/api/v1/auth/google'),
    );
    expect(login?.body).toEqual({ idToken: 'id-token-fake' });
  });

  it('mostra a mensagem da API quando o token é rejeitado e não tenta refresh', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let googleCalls = 0;
    let refreshCalls = 0;
    server.use(
      http.post('*/api/v1/auth/google', () => {
        googleCalls += 1;
        return HttpResponse.json(
          {
            error: {
              code: 'UNAUTHORIZED',
              message: 'Token Google inválido ou expirado',
              requestId: 'req-google',
            },
          },
          { status: 401 },
        );
      }),
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({ data: { user: demoUser } });
      }),
    );

    renderButton();
    await waitFor(() => expect(setupGoogleButton).toHaveBeenCalledTimes(1));

    act(() => {
      credentialCallback()('token-invalido');
    });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Token Google inválido ou expirado');
    expect(alert).toHaveTextContent('UNAUTHORIZED');
    expect(googleCalls).toBe(1);
    expect(refreshCalls).toBe(0);
    consoleError.mockRestore();
  });

  it('reinicializa e renderiza o botão ao tentar novamente', async () => {
    const user = userEvent.setup();
    vi.mocked(setupGoogleButton).mockResolvedValueOnce(false).mockResolvedValueOnce(true);

    renderButton();
    const retry = await screen.findByRole('button', { name: 'Tentar entrar com Google novamente' });
    expect(promptGoogleLogin).not.toHaveBeenCalled();

    await user.click(retry);

    await waitFor(() => expect(setupGoogleButton).toHaveBeenCalledTimes(2));
    expect(promptGoogleLogin).toHaveBeenCalledTimes(1);
  });

  it('exibe mensagem acessível quando o popup de consentimento é bloqueado', async () => {
    const user = userEvent.setup();
    vi.mocked(setupGoogleButton).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    vi.mocked(promptGoogleLogin).mockImplementation((onIssue) =>
      onIssue('O Google não abriu a janela de consentimento. Libere pop-ups e tente novamente.'),
    );

    renderButton();
    await user.click(
      await screen.findByRole('button', { name: 'Tentar entrar com Google novamente' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O Google não abriu a janela de consentimento',
    );
  });

  it('mostra aviso quando o Client ID não está configurado', () => {
    vi.mocked(googleConfigured).mockReturnValue(false);

    renderButton();

    expect(screen.getByRole('note')).toHaveTextContent('Google não configurado');
    expect(setupGoogleButton).not.toHaveBeenCalled();
  });
});
