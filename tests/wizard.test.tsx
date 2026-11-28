import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContributionWizard } from '../src/features/contributions/ContributionWizard';
import { requestLog } from '../src/test/handlers';

vi.mock('../src/features/auth/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'u1', displayName: 'Teste', role: 'user' },
    status: 'authenticated',
    isAuthenticated: true,
    signInWithGoogle: vi.fn(),
    signInWithDemo: vi.fn(),
    signOut: vi.fn(),
    refreshUser: vi.fn(),
  }),
}));

vi.mock('../src/features/map/LocationPickerMap', () => ({
  LocationPickerMap: () => <div data-testid="mapa-simulado" />,
}));

function renderWizard(route = '/contribuir?lat=-5.8&lng=-35.2') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>
        <ContributionWizard />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ContributionWizard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('envia o payload do contrato com o header CSRF', async () => {
    const user = userEvent.setup();
    renderWizard();

    expect(await screen.findByTestId('mapa-simulado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(await screen.findByRole('heading', { name: /2\. Dados básicos/ })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Nome do local/i), 'Centro Cultural');

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('heading', { name: /3\. Critérios/ })).toBeInTheDocument();

    const cards = Array.from(document.querySelectorAll('fieldset.criterion-card')) as HTMLElement[];
    expect(cards).toHaveLength(10);
    for (const card of cards) {
      await user.click(within(card).getByRole('radio', { name: /Possui/ }));
    }

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('heading', { name: /4\. Revise e envie/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enviar contribuição' }));

    expect(await screen.findByText('Enviado para revisão')).toBeInTheDocument();

    await waitFor(() => {
      expect(requestLog.some((item) => item.method === 'POST' && item.url.includes('/api/v1/places'))).toBe(true);
    });
    const request = requestLog.find(
      (item) => item.method === 'POST' && item.url.includes('/api/v1/places'),
    );
    expect(request?.headers.get('x-csrf-token')).toBe('test-csrf-token');
    expect(request?.body).toMatchObject({
      name: 'Centro Cultural',
      category: 'outro',
      location: { lat: -5.8, lng: -35.2 },
      address: { city: 'Natal', state: 'RN' },
    });
    const body = request?.body as { criteria: Array<{ key: string; status: string }> };
    expect(body.criteria).toHaveLength(10);
    expect(body.criteria.every((criterion) => criterion.status === 'possui')).toBe(true);
  });

  it('atualiza um local existente sem oferecer “incerto” como resposta', async () => {
    const user = userEvent.setup();
    renderWizard('/contribuir');

    expect(
      await screen.findByRole('button', { name: 'Atualizar local existente' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const hospital = await screen.findByRole('button', { name: /Hospital Municipal/ });
    await user.click(hospital);

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('heading', { name: /2\. Dados básicos/ })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nome do local/i)).toHaveValue('Hospital Municipal');

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('heading', { name: /3\. Critérios/ })).toBeInTheDocument();

    const firstCard = document.querySelector('fieldset.criterion-card') as HTMLElement;
    expect(within(firstCard).getAllByRole('radio')).toHaveLength(3);
    expect(within(firstCard).queryByRole('radio', { name: /^Incerto/ })).not.toBeInTheDocument();
    const naoPossui = within(firstCard).getByRole('radio', { name: /^Não possui/ });
    await user.click(naoPossui);
    expect(naoPossui).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('heading', { name: /4\. Revise e envie/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enviar contribuição' }));

    expect(await screen.findByText('Enviado para revisão')).toBeInTheDocument();
    await waitFor(() => {
      expect(
        requestLog.some(
          (item) => item.method === 'POST' && item.url.includes('/places/p1/contributions'),
        ),
      ).toBe(true);
    });
  });
});
