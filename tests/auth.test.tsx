import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../src/features/auth/AuthProvider';
import { useAuth } from '../src/features/auth/useAuth';
import { requestLog } from '../src/test/handlers';
import { server } from '../src/test/server';

function Harness() {
  const { signInWithDemo, status } = useAuth();
  return (
    <div>
      <button type="button" onClick={() => void signInWithDemo('Pessoa Teste')}>
        Entrar
      </button>
      <p data-testid="status">{status}</p>
    </div>
  );
}

describe('AuthProvider', () => {
  it('registra consentimento versionado após login demo', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => {
      expect(
        requestLog.some(
          (item) => item.method === 'PATCH' && item.url.includes('/api/v1/me/consent'),
        ),
      ).toBe(true);
    });
    const consent = requestLog.find((item) => item.method === 'PATCH');
    expect(consent?.body).toEqual({ version: '2026-11-28', accepted: true });
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
  });

  it('não derruba o login se o consentimento falhar', async () => {
    const user = userEvent.setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(
      http.patch('*/api/v1/me/consent', () =>
        HttpResponse.json(
          { error: { code: 'SERVER_ERROR', message: 'Falha', requestId: 'req-1' } },
          { status: 500 },
        ),
      ),
    );
    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByTestId('status')).toHaveTextContent('authenticated');
    expect(log).toHaveBeenCalled();
  });
});
