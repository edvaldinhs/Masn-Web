import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AccountPage } from '../src/features/auth/AccountPage';
import { rejectedContribution } from '../src/test/fixtures';
import { server } from '../src/test/server';

const authState = vi.hoisted(() => ({ role: 'user' as 'user' | 'moderator' | 'admin' }));

vi.mock('../src/features/auth/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'u1', displayName: 'Pessoa Teste', role: authState.role },
    status: 'authenticated',
    isAuthenticated: true,
    signInWithGoogle: vi.fn(),
    signInWithDemo: vi.fn(),
    signOut: vi.fn(() => Promise.resolve()),
    refreshUser: vi.fn(),
  }),
}));

function renderAccount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AccountPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function emptyContributions() {
  return http.get('*/api/v1/me/contributions', () =>
    HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0, hasMore: false } }),
  );
}

describe('AccountPage', () => {
  it('mostra as contribuições do servidor com status e motivo de rejeição', async () => {
    authState.role = 'user';
    server.use(
      http.get('*/api/v1/me/contributions', () =>
        HttpResponse.json({
          data: [rejectedContribution],
          meta: { page: 1, limit: 20, total: 1, hasMore: false },
        }),
      ),
    );

    renderAccount();

    expect(await screen.findByText('Centro Cultural')).toBeInTheDocument();
    expect(screen.getByText(/Rejeitada/)).toBeInTheDocument();
    expect(screen.getByText(/Faltou evidência/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Moderação' })).not.toBeInTheDocument();
  });

  it('exibe atalho de moderação apenas para moderadores', async () => {
    authState.role = 'moderator';
    server.use(emptyContributions());

    renderAccount();

    expect(await screen.findByRole('heading', { name: 'Moderação' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir fila de contribuições' })).toHaveAttribute(
      'href',
      '/moderacao',
    );
  });
});
