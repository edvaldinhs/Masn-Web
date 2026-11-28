import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MapPage } from '../src/features/map/MapPage';
import { places } from '../src/test/fixtures';
import { server } from '../src/test/server';

function renderMap() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: '/', element: <MapPage /> }], {
    initialEntries: ['/'],
  });
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function useDesktopViewport() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query === '(min-width: 1024px)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe('mapa principal', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('monta o container do mapa com os controles por ícone', async () => {
    renderMap();
    expect(await screen.findByRole('button', { name: 'Ver locais próximos' })).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: 'Usar minha localização' }),
    ).toBeInTheDocument();
    expect(document.querySelector('.leaflet-container')).not.toBeNull();
  });

  it('abre a lista de locais somente ao tocar no ícone', async () => {
    const user = userEvent.setup();
    renderMap();

    expect(screen.queryByRole('button', { name: /Hospital Municipal/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver locais próximos' }));

    const panel = await screen.findByRole('dialog', { name: 'Locais próximos' });
    expect(await screen.findByRole('button', { name: /Hospital Municipal/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar lista de locais' })).toBeInTheDocument();
    expect(panel).toHaveClass('detail-panel');
  });

  it('carrega mais páginas no painel de lista', async () => {
    const user = userEvent.setup();
    useDesktopViewport();
    const requestedPages: number[] = [];
    server.use(
      http.get('*/api/v1/places', ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page') ?? '1');
        requestedPages.push(page);
        return HttpResponse.json({
          data: page === 1 ? places.slice(0, 3) : places.slice(3),
          meta: { page, limit: 3, total: places.length, hasMore: page === 1 },
        });
      }),
    );
    renderMap();

    // O Leaflet emite um bbox na montagem; esperamos o debounce trocar a query
    // antes de clicar, senão a mudança de chave cancela a busca da página 2.
    await waitFor(() => expect(requestedPages).toHaveLength(2));
    await user.click(screen.getByRole('button', { name: 'Ver locais próximos' }));

    const loadMore = await screen.findByRole('button', { name: 'Carregar mais' });
    await user.click(loadMore);
    expect(await screen.findByRole('button', { name: /Prefeitura Municipal/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });
});
