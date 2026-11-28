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

  it('monta o container do mapa', async () => {
    renderMap();
    expect(await screen.findByRole('heading', { name: 'Como ler o mapa' })).toBeInTheDocument();
    expect(document.querySelector('.leaflet-container')).not.toBeNull();
  });

  it('oferece lista textual dos locais no mobile', async () => {
    const user = userEvent.setup();
    renderMap();

    expect(await screen.findByRole('heading', { name: 'Como ler o mapa' })).toBeInTheDocument();
    const summary = screen.getByText('Ver lista de locais');
    expect(summary.closest('details')).not.toHaveAttribute('open');
    await user.click(summary);

    expect(await screen.findByRole('button', { name: /Hospital Municipal/ })).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Lista de locais nesta área' }),
    ).not.toBeInTheDocument();
  });

  it('carrega mais páginas na sidebar desktop', async () => {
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
    const loadMore = await screen.findByRole('button', { name: 'Carregar mais' });
    await user.click(loadMore);
    expect(await screen.findByRole('button', { name: /Prefeitura Municipal/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });
});
