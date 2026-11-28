import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MapLegend } from '../src/features/map/MapLegend';

describe('MapLegend', () => {
  it('mostra ícones de status e de estabelecimento sem texto explicativo', () => {
    render(<MapLegend />);
    const legend = screen.getByRole('region', { name: 'Legenda do mapa' });

    expect(screen.queryByText('Como ler o mapa')).not.toBeInTheDocument();
    expect(screen.queryByText(/Incerto.*calculado/)).not.toBeInTheDocument();

    const statuses = within(legend).getByRole('list', { name: 'Status dos locais' });
    for (const label of ['Possui', 'Não possui', 'Não confirmado', 'Incerto']) {
      expect(within(statuses).getByRole('listitem', { name: label })).toBeInTheDocument();
    }

    const categories = within(legend).getByRole('list', { name: 'Tipos de estabelecimento' });
    for (const label of ['Saúde', 'Educação', 'Transporte', 'Serviço público']) {
      expect(within(categories).getByRole('listitem', { name: label })).toBeInTheDocument();
    }
  });
});
