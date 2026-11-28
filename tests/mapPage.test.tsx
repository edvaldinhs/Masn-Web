import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { MapPage } from '../src/features/map/MapPage';

describe('mapa principal', () => {
  it('monta o container do mapa', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const router = createMemoryRouter([{ path: '/', element: <MapPage /> }], {
      initialEntries: ['/'],
    });
    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
    expect(await screen.findByRole('heading', { name: 'Como ler o mapa' })).toBeInTheDocument();
    expect(document.querySelector('.leaflet-container')).not.toBeNull();
  });
});
