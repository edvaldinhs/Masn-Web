import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FilterBar } from '../src/features/places/FilterBar';
import { PlacesFilters } from '../src/features/places/PlacesFilters';
import { usePlacesByBounds } from '../src/features/places/usePlaces';
import type { Bbox } from '../src/types/api';
import { requestLog } from '../src/test/handlers';
import { useUiStore } from '../src/store/ui';

const BBOX: Bbox = [-35.4, -5.9, -35.0, -5.6];

function FilterHarness() {
  const category = useUiStore((state) => state.category);
  const status = useUiStore((state) => state.status);
  const q = useUiStore((state) => state.q);
  const { data } = usePlacesByBounds(BBOX, category, status, q);
  return (
    <div>
      <FilterBar resultCount={data?.data.length} />
      <PlacesFilters />
      <ul aria-label="Resultados">
        {data?.data.map((place) => (
          <li key={place.id}>{place.name}</li>
        ))}
      </ul>
    </div>
  );
}

describe('filtro por categoria', () => {
  it('refetcha /places com category e atualiza a lista', async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FilterHarness />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Hospital Municipal')).toBeInTheDocument();
    expect(screen.getByText('Escola Municipal')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filtrar por categoria'), 'educacao');

    expect(await screen.findByText('Escola Municipal')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Hospital Municipal')).not.toBeInTheDocument());
    expect(useUiStore.getState().category).toBe('educacao');
    expect(
      requestLog.some(
        (item) => item.method === 'GET' && new URL(item.url).searchParams.get('category') === 'educacao',
      ),
    ).toBe(true);
  });

  it('aplica a busca textual com debounce e avisa enquanto não foi aplicada', async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FilterHarness />
      </QueryClientProvider>,
    );

    const input = screen.getByLabelText('Buscar locais por nome');
    expect(await screen.findByText('Hospital Municipal')).toBeInTheDocument();
    await user.type(input, 'Escola');

    expect(input).toHaveValue('Escola');
    expect(screen.getByText('Buscando…')).toBeInTheDocument();
    expect(await screen.findByText('Escola Municipal')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Buscando…')).not.toBeInTheDocument());
    expect(
      requestLog.some(
        (item) => item.method === 'GET' && new URL(item.url).searchParams.get('q') === 'Escola',
      ),
    ).toBe(true);
    expect(useUiStore.getState().q).toBe('Escola');
  });
});
