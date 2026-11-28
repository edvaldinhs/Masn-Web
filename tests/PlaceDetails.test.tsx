import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PlaceDetails } from '../src/features/places/PlaceDetails';

function renderDetails() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <PlaceDetails id="p1" onClose={() => undefined} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PlaceDetails', () => {
  it('mostra nome, categoria, status dos critérios e confiança', async () => {
    renderDetails();

    expect(
      await screen.findByRole('heading', { name: 'Hospital Municipal' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Saúde')).toBeInTheDocument();
    expect(screen.getAllByText('Possui').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Não possui').length).toBeGreaterThan(0);
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.getByText(/Av\. Afonso Pena/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    );
  });
});
