import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MapLegend } from '../src/features/map/MapLegend';

describe('MapLegend', () => {
  it('apresenta os quatro status com símbolo e texto', () => {
    render(<MapLegend />);
    const legend = screen.getByRole('region', { name: 'Como ler o mapa' });
    const items = legend.querySelector('.legend-items') as HTMLElement;
    for (const label of ['Possui', 'Não possui', 'Não confirmado', 'Incerto']) {
      expect(within(items).getByText(label)).toBeInTheDocument();
    }
    for (const symbol of ['✓', '✕', '?', '!']) {
      expect(within(legend).getByText(symbol)).toBeInTheDocument();
    }
  });
});
