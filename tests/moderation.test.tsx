import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModerationPage } from '../src/features/moderation/ModerationPage';
import { pendingContribution } from '../src/test/fixtures';
import { requestLog } from '../src/test/handlers';
import { server } from '../src/test/server';

const authState = vi.hoisted(() => ({ role: 'moderator' as 'user' | 'moderator' | 'admin' }));

vi.mock('../src/features/auth/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'm1', displayName: 'Moderadora', role: authState.role },
    status: 'authenticated',
    isAuthenticated: true,
    signInWithGoogle: vi.fn(),
    signInWithDemo: vi.fn(),
    signOut: vi.fn(() => Promise.resolve()),
    refreshUser: vi.fn(),
  }),
}));

function renderModeration() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ModerationPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function pendingQueue() {
  return http.get('*/api/v1/moderation/contributions', () =>
    HttpResponse.json({
      data: [pendingContribution],
      meta: { page: 1, limit: 20, total: 1, hasMore: false },
    }),
  );
}

describe('ModerationPage', () => {
  beforeEach(() => {
    authState.role = 'moderator';
  });

  it('aprova uma contribuição pendente', async () => {
    const user = userEvent.setup();
    server.use(pendingQueue());

    renderModeration();

    expect(
      await screen.findByRole('heading', { name: 'Centro Cultural' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aprovar' }));

    await waitFor(() => {
      expect(
        requestLog.some(
          (item) =>
            item.method === 'POST' && item.url.includes('/moderation/contrib-pending-1/approve'),
        ),
      ).toBe(true);
    });
  });

  it('rejeita uma contribuição com motivo', async () => {
    const user = userEvent.setup();
    server.use(pendingQueue());

    renderModeration();

    expect(
      await screen.findByRole('heading', { name: 'Centro Cultural' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Rejeitar' }));
    await user.type(screen.getByLabelText('Motivo da rejeição (opcional)'), 'Faltou evidência');
    await user.click(screen.getByRole('button', { name: 'Confirmar rejeição' }));

    await waitFor(() => {
      expect(
        requestLog.some(
          (item) =>
            item.method === 'POST' && item.url.includes('/moderation/contrib-pending-1/reject'),
        ),
      ).toBe(true);
    });
    const request = requestLog.find((item) => item.url.includes('/reject'));
    expect(request?.body).toEqual({ reason: 'Faltou evidência' });
  });

  it('bloqueia contas sem permissão', async () => {
    authState.role = 'user';
    server.use(pendingQueue());

    renderModeration();

    expect(await screen.findByRole('heading', { name: 'Acesso restrito' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aprovar' })).not.toBeInTheDocument();
  });
});
